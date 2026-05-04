import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { PetAvatar } from '@/components/pets/PetAvatar';
import SectionHeader from '@/components/sections/SectionHeader';
import { StreakCelebration } from '@/components/ui/StreakCelebration';
import { XPPop } from '@/components/ui/XPPop';
import { shouldCelebrate } from '@/features/gamification';
import {
  clearWatch,
  ensureLocationPermission,
  getCurrentPosition,
  watchPosition,
} from '@/lib/deviceGeolocation';
import { createActivity as createActivityRemote } from '@/services/activity';
import { useAppStore } from '@/state/appStore';
import type { ActivityStackParamList } from '@/navigation/types';
import type { ActivityType } from '@/state/appStore';
import {
  formatElapsedHMS,
  haversineMeters,
  metersToMiles,
} from '@/utils/geo';

type Props = NativeStackScreenProps<ActivityStackParamList, 'StartWalk'>;

export function StartWalkScreen({ navigation }: Props) {
  const authUser = useAppStore((state) => state.authUser);
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const setActivePet = useAppStore((state) => state.setActivePet);
  const addActivity = useAppStore((state) => state.addActivity);
  const upsertActivity = useAppStore((state) => state.upsertActivity);
  const [selectedPetId, setSelectedPetId] = useState(activePetId ?? pets[0]?.id);
  const [activityType, setActivityType] = useState<ActivityType>('walk');
  const [duration, setDuration] = useState('30');
  const [distance, setDistance] = useState('1.0');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [showXP, setShowXP] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationStreak, setCelebrationStreak] = useState(0);

  const [tracking, setTracking] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);

  const sessionStartMs = useRef<number | null>(null);
  const lastPointRef = useRef<{ latitude: number; longitude: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const distanceMetersRef = useRef(0);

  const clearTrackingTimers = useCallback(() => {
    if (watchIdRef.current != null) {
      clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      clearTrackingTimers();
    },
    [clearTrackingTimers],
  );

  const handleSelectPet = (petId: string) => {
    setSelectedPetId(petId);
    setActivePet(petId);
  };

  const selectedPet = pets.find((pet) => pet.id === selectedPetId) ?? pets[0];

  const startGpsSession = async () => {
    setError(null);
    const permitted = await ensureLocationPermission();
    if (!permitted) {
      setError('Location permission is required to track a walk. You can still enter duration and distance manually.');
      return;
    }
    try {
      const first = await getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      });
      clearTrackingTimers();
      distanceMetersRef.current = 0;
      lastPointRef.current = first;
      sessionStartMs.current = Date.now();
      setDistanceMeters(0);
      setElapsedSec(0);
      setTracking(true);

      watchIdRef.current = watchPosition(
        (next) => {
          const prev = lastPointRef.current;
          if (prev) {
            const delta = haversineMeters(prev, next);
            distanceMetersRef.current += delta;
            setDistanceMeters(distanceMetersRef.current);
          }
          lastPointRef.current = next;
        },
        (msg) => setError(msg),
        { enableHighAccuracy: true, distanceFilter: 8, interval: 4000 },
      );

      tickRef.current = setInterval(() => {
        if (sessionStartMs.current) {
          setElapsedSec(Math.floor((Date.now() - sessionStartMs.current) / 1000));
        }
      }, 1000);
    } catch {
      setError('GPS fix failed. Move outdoors or enter duration and distance manually.');
    }
  };

  const endGpsSession = () => {
    const started = sessionStartMs.current;
    const finalElapsedSec = started ? Math.floor((Date.now() - started) / 1000) : elapsedSec;

    clearTrackingTimers();
    setTracking(false);
    sessionStartMs.current = null;
    lastPointRef.current = null;
    setElapsedSec(finalElapsedSec);

    const mi = metersToMiles(distanceMetersRef.current);
    const mins = Math.max(1, Math.round(finalElapsedSec / 60));
    setDistance(mi >= 0.01 ? mi.toFixed(2) : '0');
    if (finalElapsedSec >= 30) {
      setDuration(String(mins));
    }
  };

  const distanceMiLive = metersToMiles(distanceMeters);
  const paceLabel =
    distanceMiLive >= 0.01 && elapsedSec >= 10
      ? `${(elapsedSec / 60 / distanceMiLive).toFixed(1)} min/mi`
      : '--';

  const handleSaveWalk = async () => {
    if (!selectedPetId) {
      setError('Choose a pet first.');
      return;
    }
    if (tracking) {
      setError('End the GPS session before saving, or stop tracking first.');
      return;
    }
    const durationValue = Number(duration);
    const distanceValue = Number(distance);
    if (Number.isNaN(durationValue) || durationValue <= 0) {
      setError('Duration must be greater than zero.');
      return;
    }
    if (Number.isNaN(distanceValue) || distanceValue < 0) {
      setError('Distance must be zero or more.');
      return;
    }
    const payload = {
      petId: selectedPetId,
      type: activityType,
      dateISO: new Date().toISOString(),
      durationMinutes: durationValue,
      distanceMi: distanceValue,
      notes: notes.trim(),
    };

    let earned = 0;

    if (authUser?.id) {
      try {
        const { activity, xpEarned: xp } = await createActivityRemote(authUser.id, payload);
        upsertActivity(activity);
        earned = xp;
      } catch {
        setError('Unable to save activity to Supabase.');
        return;
      }
    } else {
      addActivity(payload);
      earned = useAppStore.getState().awardXP(activityType);
      useAppStore.getState().checkAndUpdateStreak();
    }

    setError(null);
    setXpEarned(earned);
    setShowXP(true);

    const newStreak = useAppStore.getState().streak.currentStreak;
    if (shouldCelebrate(newStreak)) {
      setCelebrationStreak(newStreak);
      setTimeout(() => setShowCelebration(true), 400);
    }

    const delayMs = earned > 0 ? 850 : 0;
    setTimeout(() => navigation.navigate('ActivityHistory'), delayMs);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScreenContainer>
        <SectionHeader
          title="Start Walk"
          subtitle="Track with GPS or enter details manually"
          actionLabel="Close"
          onActionPress={() => navigation.goBack()}
        />

        <SectionHeader title="Select Companion" />
        <View className="mb-4 flex-row gap-3">
          {pets.map((pet) => {
            const isSelected = pet.id === selectedPetId;
            return (
              <TouchableOpacity
                key={pet.id}
                className={`flex-1 rounded-2xl border px-3 py-4 ${
                  isSelected ? 'border-sky-brand bg-sky-brand/10' : 'border-duo-border'
                }`}
                onPress={() => handleSelectPet(pet.id)}
              >
                <PetAvatar pet={pet} size={44} borderRadius={14} />
                <Text className="mt-2 text-sm uppercase text-slate-muted">{pet.breed}</Text>
                <Text className="text-lg font-semibold text-slate-ink">{pet.name}</Text>
                <Text className="text-xs text-slate-muted">{pet.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View className="rounded-duo-lg bg-white p-4 shadow-sm">
          <View className="flex-row justify-between">
            <View>
              <Text className="text-xs uppercase text-slate-muted">Timer</Text>
              <Text className="text-3xl font-bold text-slate-ink">
                {formatElapsedHMS(elapsedSec)}
              </Text>
            </View>
            <View>
              <Text className="text-xs uppercase text-slate-muted">Distance</Text>
              <Text className="text-3xl font-bold text-slate-ink">
                {distanceMiLive >= 0.01 ? distanceMiLive.toFixed(2) : '0.00'} mi
              </Text>
            </View>
            <View>
              <Text className="text-xs uppercase text-slate-muted">Pace</Text>
              <Text className="text-xl font-bold text-slate-ink">{paceLabel}</Text>
            </View>
          </View>
          <Text className="mt-2 text-sm text-slate-muted">
            {tracking
              ? `Recording GPS for ${selectedPet?.name ?? 'your pup'}… stay on this screen for best accuracy.`
              : `Start a session to record time and distance for ${selectedPet?.name ?? 'your pup'}, or type values below.`}
          </Text>
          <View className="mt-3 flex-row gap-2">
            <TouchableOpacity
              className={`flex-1 rounded-2xl py-3 ${tracking ? 'bg-slate-300' : 'bg-brand-green'}`}
              onPress={() => {
                if (!tracking) void startGpsSession();
              }}
              disabled={tracking}
            >
              <Text className="text-center text-sm font-semibold text-white">Start GPS session</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 rounded-2xl py-3 ${tracking ? 'bg-orange-brand' : 'bg-slate-200'}`}
              onPress={endGpsSession}
              disabled={!tracking}
            >
              <Text
                className={`text-center text-sm font-semibold ${tracking ? 'text-white' : 'text-slate-500'}`}
              >
                End session
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <SectionHeader title="Session Details" />
        <View className="rounded-duo-lg border-2 border-duo-border bg-white p-4 shadow-sm">
          <View className="mb-2 flex-row flex-wrap gap-2">
            {(['walk', 'park', 'training', 'play', 'other'] as ActivityType[]).map((type) => (
              <TouchableOpacity
                key={type}
                className={`rounded-pill px-3 py-1 ${
                  activityType === type ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
                }`}
                onPress={() => setActivityType(type)}
              >
                <Text className="text-xs font-semibold capitalize text-slate-ink">{type}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text className="mb-1 text-xs text-slate-muted">
            Saved to log (edit if needed after GPS session)
          </Text>
          <TextInput
            value={duration}
            onChangeText={setDuration}
            keyboardType="numeric"
            placeholder="Duration (min)"
            className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={distance}
            onChangeText={setDistance}
            keyboardType="decimal-pad"
            placeholder="Distance (mi)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Notes (optional)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          {error ? <Text className="mt-2 text-xs text-rose-500">{error}</Text> : null}
        </View>

        <SectionHeader title="Session Controls" />
        <View className="flex-row gap-3">
          <TouchableOpacity
            className="flex-1 rounded-duo-lg bg-slate-ink/90 py-4"
            onPress={() => {
              void handleSaveWalk();
            }}
          >
            <Text className="text-center text-base font-semibold text-white">Save Walk</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 rounded-duo-lg border-2 border-duo-border py-4">
            <Text className="text-center text-base font-semibold text-slate-ink">Add Photos</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          className="mt-3 rounded-duo-lg border-2 border-duo-border py-4"
          onPress={() => navigation.goBack()}
        >
          <Text className="text-center text-base font-semibold text-slate-ink">Back to Activity</Text>
        </TouchableOpacity>
      </ScreenContainer>

      <XPPop xp={xpEarned} visible={showXP} onDone={() => setShowXP(false)} />
      <StreakCelebration
        streak={celebrationStreak}
        visible={showCelebration}
        onDone={() => setShowCelebration(false)}
      />
    </View>
  );
}

export default StartWalkScreen;
