import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';

type ExploreCategory =
  | 'dog_parks'
  | 'walking_trails'
  | 'beaches'
  | 'hiking_trails'
  | 'pet_friendly';

type ExplorePlace = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  rating?: number;
  userRatingsTotal?: number;
  distanceMeters?: number;
  googleMapsUrl: string;
  categories: ExploreCategory[];
};

type GeoPosition = {
  coords: {
    latitude: number;
    longitude: number;
  };
};

type GeoApi = {
  getCurrentPosition: (
    success: (position: GeoPosition) => void,
    error?: () => void,
    options?: { enableHighAccuracy?: boolean; timeout?: number; maximumAge?: number },
  ) => void;
};

const DEFAULT_RADIUS_METERS = 5000;
const categoryConfig: Record<
  ExploreCategory,
  { label: string; type?: string; keyword?: string }
> = {
  dog_parks: { label: 'Dog Parks', type: 'dog_park' },
  walking_trails: { label: 'Walking Trails', type: 'park', keyword: 'walking trail' },
  beaches: { label: 'Beaches', type: 'park', keyword: 'dog friendly beach' },
  hiking_trails: { label: 'Hiking Trails', type: 'park', keyword: 'hiking trail' },
  pet_friendly: { label: 'Pet-friendly', keyword: 'pet friendly' },
};
const allCategories = Object.keys(categoryConfig) as ExploreCategory[];

const toRad = (value: number) => (value * Math.PI) / 180;
const haversineMeters = (
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
) => {
  const earthRadius = 6371000;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadius * c;
};

const milesFromMeters = (meters?: number) =>
  meters === undefined ? null : (meters / 1609.344).toFixed(1);

const buildGoogleMapsUrl = (name: string, lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${name} ${lat},${lng}`,
  )}`;

const mapStaticUrl = ({
  apiKey,
  center,
  places,
  selectedPlaceId,
}: {
  apiKey: string;
  center: { lat: number; lng: number };
  places: ExplorePlace[];
  selectedPlaceId: string | null;
}) => {
  const base = `https://maps.googleapis.com/maps/api/staticmap?size=1000x560&scale=2&zoom=13&maptype=roadmap&center=${center.lat},${center.lng}`;
  const markers = places.slice(0, 20).map((place) => {
    const color = place.id === selectedPlaceId ? 'red' : 'blue';
    return `markers=color:${color}%7Clabel:%E2%80%A2%7C${place.lat},${place.lng}`;
  });
  return `${base}&${markers.join('&')}&key=${encodeURIComponent(apiKey)}`;
};

const geocodeQuery = async (apiKey: string, query: string) => {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    query,
  )}&key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url);
  const payload = await response.json();
  if (payload.status !== 'OK' || !payload.results?.[0]) {
    throw new Error('Could not find that city or zip.');
  }
  const location = payload.results[0].geometry.location;
  return { lat: location.lat as number, lng: location.lng as number };
};

const fetchNearbyPlaces = async ({
  apiKey,
  center,
  selectedCategories,
}: {
  apiKey: string;
  center: { lat: number; lng: number };
  selectedCategories: ExploreCategory[];
}): Promise<ExplorePlace[]> => {
  const categories =
    selectedCategories.length > 0 ? selectedCategories : allCategories;
  const map = new Map<string, ExplorePlace>();

  for (const category of categories) {
    const config = categoryConfig[category];
    const url = new URL(
      'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
    );
    url.searchParams.set('location', `${center.lat},${center.lng}`);
    url.searchParams.set('radius', String(DEFAULT_RADIUS_METERS));
    if (config.type) url.searchParams.set('type', config.type);
    if (config.keyword) url.searchParams.set('keyword', config.keyword);
    url.searchParams.set('key', apiKey);

    const response = await fetch(url.toString());
    const payload = await response.json();
    if (
      payload.status !== 'OK' &&
      payload.status !== 'ZERO_RESULTS' &&
      payload.status !== 'INVALID_REQUEST'
    ) {
      continue;
    }

    const results = (payload.results ?? []) as Array<{
      place_id: string;
      name: string;
      geometry?: { location?: { lat: number; lng: number } };
      vicinity?: string;
      rating?: number;
      user_ratings_total?: number;
    }>;

    for (const place of results) {
      const lat = place.geometry?.location?.lat;
      const lng = place.geometry?.location?.lng;
      if (!place.place_id || !place.name || lat === undefined || lng === undefined) {
        continue;
      }
      const normalized: ExplorePlace = {
        id: place.place_id,
        name: place.name,
        lat,
        lng,
        address: place.vicinity ?? 'Address unavailable',
        rating: place.rating,
        userRatingsTotal: place.user_ratings_total,
        distanceMeters: haversineMeters(center, { lat, lng }),
        googleMapsUrl: buildGoogleMapsUrl(place.name, lat, lng),
        categories: [category],
      };
      const existing = map.get(normalized.id);
      if (existing) {
        map.set(normalized.id, {
          ...existing,
          categories: Array.from(new Set([...existing.categories, category])),
        });
      } else {
        map.set(normalized.id, normalized);
      }
    }
  }

  return Array.from(map.values())
    .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0))
    .slice(0, 30);
};

export function ExploreScreen() {
  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY ??
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ??
    process.env.VITE_GOOGLE_MAPS_API_KEY ??
    '';
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [manualQuery, setManualQuery] = useState('');
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'loading' | 'ready' | 'denied' | 'error'
  >('idle');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [places, setPlaces] = useState<ExplorePlace[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] =
    useState<ExploreCategory[]>(allCategories);
  const [mapSize, setMapSize] = useState({ width: 320, height: 220 });

  const selectedPlace = useMemo(
    () => places.find((item) => item.id === selectedPlaceId) ?? null,
    [places, selectedPlaceId],
  );

  const refreshPlaces = useCallback(
    async (nextCenter: { lat: number; lng: number }) => {
      if (!apiKey) return;
      setIsFetching(true);
      setFetchError(null);
      try {
        const results = await fetchNearbyPlaces({
          apiKey,
          center: nextCenter,
          selectedCategories,
        });
        setPlaces(results);
        setSelectedPlaceId((prev) => prev ?? results[0]?.id ?? null);
      } catch (error) {
        setFetchError(error instanceof Error ? error.message : 'Failed to load places.');
      } finally {
        setIsFetching(false);
      }
    },
    [apiKey, selectedCategories],
  );

  const requestLocation = useCallback(() => {
    const maybeNavigator = globalThis as unknown as {
      navigator?: { geolocation?: GeoApi };
    };
    const geo = maybeNavigator.navigator?.geolocation;
    if (!geo) {
      setLocationStatus('error');
      setLocationError('Location unavailable. Enter a city or zip.');
      return;
    }
    setLocationStatus('loading');
    geo.getCurrentPosition(
      (position) => {
        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCenter(nextCenter);
        setLocationStatus('ready');
        setLocationError(null);
        void refreshPlaces(nextCenter);
      },
      () => {
        setLocationStatus('denied');
        setLocationError('Location access denied. Enter a city or zip below.');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 },
    );
  }, [refreshPlaces]);

  useEffect(() => {
    if (center) return;
    requestLocation();
  }, [center, requestLocation]);

  const handleManualSearch = async () => {
    if (!apiKey) return;
    if (!manualQuery.trim()) return;
    setIsFetching(true);
    setFetchError(null);
    try {
      const nextCenter = await geocodeQuery(apiKey, manualQuery.trim());
      setCenter(nextCenter);
      setLocationStatus('ready');
      setLocationError(null);
      await refreshPlaces(nextCenter);
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : 'Could not search this area.');
    } finally {
      setIsFetching(false);
    }
  };

  const toggleCategory = (category: ExploreCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  };

  const handleRefreshArea = () => {
    if (!center) return;
    void refreshPlaces(center);
  };

  const openMaps = async (place: ExplorePlace) => {
    const deepLink =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?ll=${place.lat},${place.lng}&q=${encodeURIComponent(
            place.name,
          )}`
        : `geo:${place.lat},${place.lng}?q=${encodeURIComponent(
            `${place.lat},${place.lng}(${place.name})`,
          )}`;
    try {
      await Linking.openURL(deepLink);
    } catch {
      await Linking.openURL(place.googleMapsUrl);
    }
  };

  const projectedMarkers = useMemo(() => {
    if (!center) return [];
    const latSpan = (DEFAULT_RADIUS_METERS * 2) / 111000;
    const lngSpan =
      (DEFAULT_RADIUS_METERS * 2) /
      (111000 * Math.max(0.25, Math.cos((center.lat * Math.PI) / 180)));
    return places.slice(0, 20).map((place) => {
      const x =
        ((place.lng - center.lng) / lngSpan) * mapSize.width + mapSize.width / 2;
      const y =
        ((center.lat - place.lat) / latSpan) * mapSize.height + mapSize.height / 2;
      return { place, x, y };
    });
  }, [center, places, mapSize.height, mapSize.width]);

  if (!apiKey) {
    return (
      <ScreenContainer>
        <View className="rounded-card border border-slate-border bg-white p-4 shadow-sm">
          <Text className="text-base font-semibold text-slate-ink">Explore is not configured.</Text>
          <Text className="mt-1 text-sm text-slate-muted">
            Add `GOOGLE_MAPS_API_KEY` (or `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`) to run Explore.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SectionHeader
        title="Explore"
        subtitle="Find dog-friendly spots nearby"
        actionLabel="Use location"
        onActionPress={requestLocation}
      />
      {(locationStatus === 'denied' || locationStatus === 'error') && locationError ? (
        <View className="mb-3 rounded-card border border-slate-border bg-white p-3 shadow-sm">
          <Text className="text-sm text-slate-muted">{locationError}</Text>
        </View>
      ) : null}

      <View className="mb-3 rounded-card border border-slate-border bg-white p-3 shadow-sm">
        <Text className="text-sm font-semibold text-slate-ink">Manual city/zip search</Text>
        <View className="mt-2 flex-row gap-2">
          <TextInput
            value={manualQuery}
            onChangeText={setManualQuery}
            placeholder="City or zip"
            className="flex-1 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          <TouchableOpacity className="rounded-2xl bg-slate-ink px-3 py-2" onPress={handleManualSearch}>
            <Text className="text-sm font-semibold text-white">Search</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="rounded-card border border-slate-border bg-white p-3 shadow-sm">
          <View className="mb-2 flex-row flex-wrap gap-2">
            {allCategories.map((category) => (
              <TouchableOpacity
                key={category}
                className={`rounded-pill px-3 py-1 ${
                  selectedCategories.includes(category)
                    ? 'bg-sky-brand/15'
                    : 'border border-slate-border'
                }`}
                onPress={() => toggleCategory(category)}
              >
                <Text className="text-xs font-semibold text-slate-ink">
                  {categoryConfig[category].label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            className="rounded-2xl border border-slate-border px-3 py-2"
            onPress={handleRefreshArea}
            disabled={!center || isFetching}
          >
            <Text className="text-center text-sm font-semibold text-slate-ink">
              Search this area
            </Text>
          </TouchableOpacity>
        </View>

        <View
          className="mt-3 overflow-hidden rounded-card border border-slate-border bg-white shadow-sm"
          onLayout={(event) =>
            setMapSize({
              width: Math.max(200, event.nativeEvent.layout.width),
              height: 220,
            })
          }
        >
          {center ? (
            <View style={{ height: 220 }}>
              <View style={{ height: 220, backgroundColor: '#e2e8f0' }}>
                <Image
                  source={{
                    uri: mapStaticUrl({ apiKey, center, places, selectedPlaceId }),
                  }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                  }}
                >
                  {projectedMarkers.map(({ place, x, y }) => (
                    <TouchableOpacity
                      key={place.id}
                      onPress={() => setSelectedPlaceId(place.id)}
                      style={{
                        position: 'absolute',
                        left: Math.min(mapSize.width - 24, Math.max(0, x - 12)),
                        top: Math.min(196, Math.max(0, y - 12)),
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor:
                          selectedPlaceId === place.id ? '#ef4444' : '#2563eb',
                      }}
                    >
                      <Text style={{ color: 'white', fontSize: 10 }}>•</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View className="border-t border-slate-border px-3 py-2">
                <Text className="text-xs text-slate-muted">
                  Map markers ({places.length}) · tap marker or list item to select
                </Text>
              </View>
            </View>
          ) : (
            <View className="h-[220px] items-center justify-center">
              <Text className="text-sm text-slate-muted">
                Use location or search city/zip to load map.
              </Text>
            </View>
          )}
        </View>

        {isFetching ? (
          <View className="mt-3 flex-row items-center gap-2 rounded-card bg-white p-4 shadow-sm">
            <ActivityIndicator />
            <Text className="text-sm text-slate-muted">Loading nearby places…</Text>
          </View>
        ) : null}
        {fetchError ? (
          <View className="mt-3 rounded-card border border-slate-border bg-white p-4 shadow-sm">
            <Text className="text-sm text-rose-500">{fetchError}</Text>
          </View>
        ) : null}

        {selectedPlace ? (
          <View className="mt-3 rounded-card border border-slate-border bg-white p-4 shadow-sm">
            <Text className="text-xs uppercase text-slate-muted">Selected place</Text>
            <Text className="text-base font-semibold text-slate-ink">{selectedPlace.name}</Text>
            <Text className="text-sm text-slate-muted">{selectedPlace.address}</Text>
            <Text className="mt-1 text-sm text-slate-muted">
              {selectedPlace.rating ? `⭐ ${selectedPlace.rating.toFixed(1)} ` : ''}
              {selectedPlace.userRatingsTotal
                ? `(${selectedPlace.userRatingsTotal} reviews) · `
                : ''}
              {milesFromMeters(selectedPlace.distanceMeters)
                ? `${milesFromMeters(selectedPlace.distanceMeters)} mi away`
                : ''}
            </Text>
            <TouchableOpacity
              className="mt-3 rounded-2xl bg-slate-ink px-3 py-3"
              onPress={() => openMaps(selectedPlace)}
            >
              <Text className="text-center text-sm font-semibold text-white">
                Open in Maps
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View className="mt-3 gap-3 pb-10">
          {places.map((place) => {
            const isSelected = place.id === selectedPlaceId;
            const distance = milesFromMeters(place.distanceMeters);
            return (
              <TouchableOpacity
                key={place.id}
                className={`rounded-card border bg-white p-4 shadow-sm ${
                  isSelected ? 'border-sky-brand' : 'border-slate-border'
                }`}
                onPress={() => setSelectedPlaceId(place.id)}
                activeOpacity={0.85}
              >
                <Text className="text-base font-semibold text-slate-ink">{place.name}</Text>
                <Text className="text-sm text-slate-muted">{place.address}</Text>
                <Text className="mt-1 text-sm text-slate-muted">
                  {place.rating ? `⭐ ${place.rating.toFixed(1)} ` : ''}
                  {distance ? `· ${distance} mi` : ''}
                </Text>
                <View className="mt-2 flex-row flex-wrap gap-1">
                  {place.categories.map((category) => (
                    <View key={`${place.id}-${category}`} className="rounded-pill bg-slate-surface px-2 py-1">
                      <Text className="text-[10px] font-semibold text-slate-ink">
                        {categoryConfig[category].label}
                      </Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
          {!isFetching && places.length === 0 ? (
            <View className="rounded-card border border-slate-border bg-white p-4 shadow-sm">
              <Text className="text-sm text-slate-muted">
                No places yet. Try different categories or search another area.
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

export default ExploreScreen;
