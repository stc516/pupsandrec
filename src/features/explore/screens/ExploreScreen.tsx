import { EXPO_PUBLIC_GOOGLE_MAPS_API_KEY } from '@env';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ensureLocationPermission,
  getCurrentPosition,
} from '@/lib/deviceGeolocation';
import { useTabScreenBottomPadding } from '@/hooks/useTabScreenBottomPadding';

// ─── Types ────────────────────────────────────────────────────────────────────

type PlaceCategory = 'dog_parks' | 'trails' | 'beaches' | 'pet_friendly';

type Place = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  rating?: number;
  isOpen?: boolean;
  distanceMi?: number;
  category: PlaceCategory;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const API_KEY = EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

const CATEGORY_CONFIG: Record<
  PlaceCategory,
  { label: string; emoji: string; keyword: string; type?: string }
> = {
  dog_parks: { label: 'Dog Parks', emoji: '🐾', keyword: 'dog park', type: 'park' },
  trails: { label: 'Trails', emoji: '⛰️', keyword: 'hiking trail' },
  beaches: { label: 'Beaches', emoji: '🌊', keyword: 'dog beach' },
  pet_friendly: { label: 'Pet-friendly', emoji: '🐶', keyword: 'pet friendly' },
};

const ALL_CATEGORIES = Object.keys(CATEGORY_CONFIG) as PlaceCategory[];
const SEARCH_RADIUS = 5000;
const BOTTOM_SHEET_HEIGHT = 240;
const DEFAULT_DELTA = 0.08;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toRad = (v: number) => (v * Math.PI) / 180;

const haversineMi = (
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number => {
  const R = 3958.8;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinA =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(sinA), Math.sqrt(1 - sinA));
};

const appleMapsDirectionsUrl = (lat: number, lng: number, name: string) =>
  `http://maps.apple.com/?daddr=${lat},${lng}&dirflg=d&q=${encodeURIComponent(name)}`;

const googleMapsDirectionsUrl = (lat: number, lng: number, name: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_name=${encodeURIComponent(name)}`;

async function fetchCategory(
  center: { lat: number; lng: number },
  category: PlaceCategory,
): Promise<Place[]> {
  const config = CATEGORY_CONFIG[category];
  const params = new URLSearchParams({
    location: `${center.lat},${center.lng}`,
    radius: String(SEARCH_RADIUS),
    keyword: config.keyword,
    key: API_KEY,
  });
  if (config.type) params.set('type', config.type);

  const res = await fetch(
    `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params}`,
  );
  const json = await res.json();

  if (json.status === 'REQUEST_DENIED' || json.status === 'OVER_QUERY_LIMIT') {
    throw new Error(`Places API: ${json.status} — check billing and API key restrictions.`);
  }
  if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') return [];

  return ((json.results ?? []) as any[])
    .filter(
      (r: any) =>
        r.place_id &&
        r.name &&
        r.geometry?.location?.lat !== undefined,
    )
    .map((r: any) => ({
      id: r.place_id as string,
      name: r.name as string,
      lat: r.geometry.location.lat as number,
      lng: r.geometry.location.lng as number,
      address: (r.vicinity ?? 'Address unavailable') as string,
      rating: r.rating as number | undefined,
      isOpen: r.opening_hours?.open_now as boolean | undefined,
      distanceMi: haversineMi(center, {
        lat: r.geometry.location.lat,
        lng: r.geometry.location.lng,
      }),
      category,
    }));
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ExploreScreen() {
  const bottomPad = useTabScreenBottomPadding(20);
  const mapRef = useRef<MapView>(null);

  const [region, setRegion] = useState<Region | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [activeFilter, setActiveFilter] = useState<PlaceCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locStatus, setLocStatus] = useState<'idle' | 'loading' | 'ready' | 'denied' | 'error'>('idle');
  const [locError, setLocError] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  // Bottom sheet animation
  const sheetAnim = useRef(new Animated.Value(0)).current;

  const selectedPlace = useMemo(
    () => places.find((p) => p.id === selectedId) ?? null,
    [places, selectedId],
  );

  const visiblePlaces = useMemo(
    () =>
      activeFilter === 'all'
        ? places
        : places.filter((p) => p.category === activeFilter),
    [places, activeFilter],
  );

  // ── Sheet controls ──────────────────────────────────────────────────────────

  const openSheet = useCallback(() => {
    Animated.spring(sheetAnim, {
      toValue: 1,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start();
  }, [sheetAnim]);

  const closeSheet = useCallback(() => {
    Animated.spring(sheetAnim, {
      toValue: 0,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start();
    setSelectedId(null);
  }, [sheetAnim]);

  useEffect(() => {
    if (selectedId) openSheet();
  }, [selectedId, openSheet]);

  const sheetTranslateY = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [BOTTOM_SHEET_HEIGHT + 60, 0],
  });

  // ── Location + Places ───────────────────────────────────────────────────────

  const loadPlaces = useCallback(async (center: { lat: number; lng: number }) => {
    if (!API_KEY) return;
    setIsFetching(true);
    setFetchError(null);
    try {
      const results = await Promise.all(
        ALL_CATEGORIES.map((cat) => fetchCategory(center, cat)),
      );
      const merged = new Map<string, Place>();
      for (const batch of results) {
        for (const place of batch) {
          if (!merged.has(place.id)) merged.set(place.id, place);
        }
      }
      setPlaces(
        Array.from(merged.values()).sort(
          (a, b) => (a.distanceMi ?? 99) - (b.distanceMi ?? 99),
        ),
      );
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load places.');
    } finally {
      setIsFetching(false);
    }
  }, []);

  const requestLocation = useCallback(() => {
    const run = async () => {
      setLocStatus('loading');
      setLocError(null);
      const permitted = await ensureLocationPermission();
      if (!permitted) {
        setLocStatus('denied');
        setLocError('Location access denied. Enable it in Settings to see nearby spots.');
        return;
      }
      try {
        const coords = await getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 60000,
        });
        const center = { lat: coords.latitude, lng: coords.longitude };
        const nextRegion: Region = {
          latitude: center.lat,
          longitude: center.lng,
          latitudeDelta: DEFAULT_DELTA,
          longitudeDelta: DEFAULT_DELTA,
        };
        setUserCoords(center);
        setRegion(nextRegion);
        setLocStatus('ready');
        void loadPlaces(center);
      } catch {
        setLocStatus('error');
        setLocError('Could not get GPS. Check Settings → PackStride → Location.');
      }
    };
    void run();
  }, [loadPlaces]);

  useEffect(() => {
    if (locStatus === 'idle') requestLocation();
  }, [locStatus, requestLocation]);

  const reCenterMap = useCallback(() => {
    if (!userCoords || !mapRef.current) return;
    mapRef.current.animateToRegion(
      {
        latitude: userCoords.lat,
        longitude: userCoords.lng,
        latitudeDelta: DEFAULT_DELTA,
        longitudeDelta: DEFAULT_DELTA,
      },
      400,
    );
  }, [userCoords]);

  // ── Directions ──────────────────────────────────────────────────────────────

  const openDirections = async (place: Place) => {
    const url =
      Platform.OS === 'ios'
        ? appleMapsDirectionsUrl(place.lat, place.lng, place.name)
        : googleMapsDirectionsUrl(place.lat, place.lng, place.name);
    await Linking.openURL(url);
  };

  // ── No API key guard ────────────────────────────────────────────────────────

  if (!API_KEY) {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#FFF8F3' }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ fontSize: 32, marginBottom: 12 }}>🗺️</Text>
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#1E1E2E', marginBottom: 6 }}>
            Explore not configured
          </Text>
          <Text style={{ fontSize: 14, color: '#6B7280', textAlign: 'center' }}>
            Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY to your .env file to enable the map.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Permission denied / error state ────────────────────────────────────────

  if (locStatus === 'denied' || locStatus === 'error') {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#FFF8F3' }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>📍</Text>
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#1E1E2E', marginBottom: 8 }}>
            Location needed
          </Text>
          <Text
            style={{ fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 20 }}
          >
            {locError}
          </Text>
          <TouchableOpacity
            onPress={() => Linking.openSettings()}
            style={{
              marginTop: 20,
              backgroundColor: '#FF6B3D',
              borderRadius: 14,
              paddingHorizontal: 28,
              paddingVertical: 12,
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
              Open Settings
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={requestLocation}
            style={{ marginTop: 12, paddingVertical: 8 }}
          >
            <Text style={{ color: '#FF6B3D', fontWeight: '600', fontSize: 14 }}>
              Try again
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* ── Full-screen map ── */}
      {region ? (
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFillObject}
          initialRegion={region}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass={false}
          toolbarEnabled={false}
        >
          {visiblePlaces.map((place) => (
            <Marker
              key={place.id}
              coordinate={{ latitude: place.lat, longitude: place.lng }}
              onPress={() => setSelectedId(place.id)}
            >
              <View
                style={[
                  styles.markerBubble,
                  selectedId === place.id && styles.markerBubbleSelected,
                ]}
              >
                <Text style={styles.markerEmoji}>
                  {CATEGORY_CONFIG[place.category].emoji}
                </Text>
              </View>
            </Marker>
          ))}
        </MapView>
      ) : (
        // Loading state — shown while GPS is resolving
        <View style={[StyleSheet.absoluteFillObject, styles.mapPlaceholder]}>
          <Text style={{ fontSize: 40, marginBottom: 12 }}>🐾</Text>
          <Text style={{ color: '#6B7280', fontSize: 14 }}>Finding your location...</Text>
        </View>
      )}

      {/* ── Filter pills (top) ── */}
      <SafeAreaView edges={['top']} pointerEvents="box-none">
        <View style={styles.filtersRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersContent}
          >
            {/* "All" pill */}
            <TouchableOpacity
              onPress={() => setActiveFilter('all')}
              style={[
                styles.filterPill,
                activeFilter === 'all' && styles.filterPillActive,
              ]}
            >
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'all' && styles.filterPillTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>

            {ALL_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveFilter(cat)}
                style={[
                  styles.filterPill,
                  activeFilter === cat && styles.filterPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    activeFilter === cat && styles.filterPillTextActive,
                  ]}
                >
                  {CATEGORY_CONFIG[cat].emoji} {CATEGORY_CONFIG[cat].label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Fetching indicator */}
          {isFetching ? (
            <View style={styles.fetchingBadge}>
              <Text style={{ color: '#fff', fontSize: 11, fontWeight: '600' }}>
                Loading spots...
              </Text>
            </View>
          ) : null}
        </View>

        {fetchError ? (
          <View style={styles.errorBanner}>
            <Text style={{ color: '#DC2626', fontSize: 12 }}>{fetchError}</Text>
          </View>
        ) : null}
      </SafeAreaView>

      {/* ── Re-center FAB (bottom right) ── */}
      <View
        style={[
          styles.recenterFab,
          { bottom: BOTTOM_SHEET_HEIGHT + 16 + bottomPad },
        ]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          onPress={reCenterMap}
          style={styles.fabButton}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 18 }}>📍</Text>
        </TouchableOpacity>
      </View>

      {/* ── Bottom sheet ── */}
      {selectedPlace ? (
        <Animated.View
          style={[
            styles.bottomSheet,
            { paddingBottom: bottomPad + 12, transform: [{ translateY: sheetTranslateY }] },
          ]}
        >
          {/* Drag handle */}
          <View style={styles.dragHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetEmoji}>
              {CATEGORY_CONFIG[selectedPlace.category].emoji}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetName} numberOfLines={1}>
                {selectedPlace.name}
              </Text>
              <Text style={styles.sheetAddress} numberOfLines={1}>
                {selectedPlace.address}
              </Text>
              <View style={styles.sheetMeta}>
                {selectedPlace.rating !== undefined ? (
                  <Text style={styles.sheetMetaText}>
                    ⭐ {selectedPlace.rating.toFixed(1)}
                  </Text>
                ) : null}
                {selectedPlace.isOpen !== undefined ? (
                  <Text
                    style={[
                      styles.sheetMetaText,
                      { color: selectedPlace.isOpen ? '#16A34A' : '#DC2626' },
                    ]}
                  >
                    {selectedPlace.isOpen ? 'Open now' : 'Closed'}
                  </Text>
                ) : null}
                {selectedPlace.distanceMi !== undefined ? (
                  <Text style={styles.sheetMetaText}>
                    📍 {selectedPlace.distanceMi.toFixed(1)} mi away
                  </Text>
                ) : null}
              </View>
            </View>
            <TouchableOpacity onPress={closeSheet} style={styles.closeButton}>
              <Text style={{ fontSize: 15, color: '#6B7280' }}>✕</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.directionsButton}
            onPress={() => void openDirections(selectedPlace)}
            activeOpacity={0.85}
          >
            <Text style={styles.directionsButtonText}>Get Directions →</Text>
          </TouchableOpacity>
        </Animated.View>
      ) : null}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  mapPlaceholder: {
    backgroundColor: '#F5F0EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersRow: {
    paddingTop: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    flexDirection: 'row',
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  filterPillActive: {
    backgroundColor: '#FF6B3D',
    borderColor: '#FF6B3D',
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  filterPillTextActive: {
    color: '#fff',
  },
  fetchingBadge: {
    alignSelf: 'flex-start',
    marginLeft: 16,
    marginTop: 4,
    backgroundColor: '#374151',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  markerBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  markerBubbleSelected: {
    backgroundColor: '#FF6B3D',
    borderColor: '#fff',
    borderWidth: 2,
  },
  markerEmoji: {
    fontSize: 18,
    lineHeight: 22,
  },
  recenterFab: {
    position: 'absolute',
    right: 16,
  },
  fabButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: BOTTOM_SHEET_HEIGHT,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 16,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  sheetEmoji: {
    fontSize: 30,
    lineHeight: 36,
    marginTop: 2,
  },
  sheetName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E1E2E',
    lineHeight: 22,
  },
  sheetAddress: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  sheetMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  sheetMetaText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionsButton: {
    marginTop: 16,
    backgroundColor: '#FF6B3D',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  directionsButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default ExploreScreen;
