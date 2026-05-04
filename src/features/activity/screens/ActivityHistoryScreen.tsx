import { useMemo, useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTabScreenBottomPadding } from '@/hooks/useTabScreenBottomPadding';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import TimelineCard from '@/components/cards/TimelineCard';
import SectionHeader from '@/components/sections/SectionHeader';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import {
  deleteActivity as deleteActivityRemote,
  updateActivity as updateActivityRemote,
} from '@/services/activity';
import type { ActivityStackParamList } from '@/navigation/types';
import { useAppStore, type ActivityType } from '@/state/appStore';

type Props = NativeStackScreenProps<ActivityStackParamList, 'ActivityHistory'>;

const activityTypes: Array<ActivityType | 'all'> = ['all', 'walk', 'park', 'training', 'play', 'other'];
const ranges = ['7', '30', 'all'] as const;
type RangeFilter = (typeof ranges)[number];

const startOfDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate());

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

function ActivityListSeparator() {
  return <View className="h-3" />;
}

export function ActivityHistoryScreen({ navigation }: Props) {
  const authUser = useAppStore((state) => state.authUser);
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const activities = useAppStore((state) => state.activities);
  const upsertActivity = useAppStore((state) => state.upsertActivity);
  const updateActivityLocal = useAppStore((state) => state.updateActivity);
  const deleteActivityLocal = useAppStore((state) => state.deleteActivity);
  const [typeFilter, setTypeFilter] = useState<ActivityType | 'all'>('all');
  const [rangeFilter, setRangeFilter] = useState<RangeFilter>('30');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDuration, setEditDuration] = useState('');
  const [editDistance, setEditDistance] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const listBottomPad = useTabScreenBottomPadding(24);

  const petById = useMemo(
    () => pets.reduce<Record<string, string>>((acc, pet) => ({ ...acc, [pet.id]: pet.name }), {}),
    [pets],
  );

  const petActivities = activities
    .filter((item) => (petContextMode === 'all' ? true : activePetId ? item.petId === activePetId : true))
    .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());

  const filtered = petActivities.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (rangeFilter === 'all') return true;
    const days = Number(rangeFilter);
    const today = startOfDay(new Date()).getTime();
    const itemDay = startOfDay(new Date(item.dateISO)).getTime();
    const diff = (today - itemDay) / (24 * 60 * 60 * 1000);
    return diff >= 0 && diff <= days - 1;
  });

  const filteredMinutes = filtered.reduce((sum, item) => sum + (item.durationMinutes ?? 0), 0);
  const filteredDistance = filtered.reduce((sum, item) => sum + (item.distanceMi ?? 0), 0);

  const beginEdit = (id: string) => {
    const target = petActivities.find((item) => item.id === id);
    if (!target) return;
    setEditingId(id);
    setEditDuration(String(target.durationMinutes ?? 0));
    setEditDistance(String(target.distanceMi ?? 0));
    setEditNotes(target.notes ?? '');
    setEditError(null);
  };

  const saveEdit = async (id: string) => {
    const duration = Number(editDuration);
    const distance = Number(editDistance);
    if (Number.isNaN(duration) || duration < 0) {
      setEditError('Duration must be zero or more.');
      return;
    }
    if (Number.isNaN(distance) || distance < 0) {
      setEditError('Distance must be zero or more.');
      return;
    }
    const updates = {
      durationMinutes: duration,
      distanceMi: distance,
      notes: editNotes.trim(),
    };
    if (authUser?.id) {
      try {
        const updated = await updateActivityRemote(authUser.id, id, updates);
        upsertActivity(updated);
      } catch {
        setEditError('Unable to save changes to Supabase.');
        return;
      }
    } else {
      updateActivityLocal(id, updates);
    }
    setEditingId(null);
    setEditError(null);
  };

  const removeActivity = async (id: string) => {
    if (authUser?.id) {
      try {
        await deleteActivityRemote(authUser.id, id);
      } catch {
        setEditError('Unable to delete activity from Supabase.');
        return;
      }
    }
    deleteActivityLocal(id);
    if (editingId === id) {
      setEditingId(null);
      setEditError(null);
    }
  };
  const confirmRemoveActivity = (id: string) => {
    Alert.alert('Delete activity entry?', 'This activity entry will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeActivity(id);
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Activity History" subtitle="Filter, edit, and manage activity entries" />
      <SectionHeader title="Filters + Summary" actionLabel="Close" onActionPress={() => navigation.goBack()} />
      <Card className="border-0">
        <Text className="text-sm font-semibold text-slate-ink">Filters</Text>
        <View className="mt-2 flex-row flex-wrap gap-2">
          {activityTypes.map((type) => (
            <TouchableOpacity
              key={type}
              className={`rounded-pill px-3 py-1 ${
                typeFilter === type ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
              }`}
              onPress={() => setTypeFilter(type)}
            >
              <Text className="text-xs font-semibold capitalize text-slate-ink">{type}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View className="mt-2 flex-row gap-2">
          {ranges.map((range) => (
            <TouchableOpacity
              key={range}
              className={`rounded-pill px-3 py-1 ${
                rangeFilter === range ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
              }`}
              onPress={() => setRangeFilter(range)}
            >
              <Text className="text-xs font-semibold text-slate-ink">
                {range === 'all' ? 'All time' : `Last ${range}d`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View className="mt-3 rounded-2xl border-2 border-duo-border bg-duo-card px-3 py-3">
          <Text className="text-xs uppercase text-slate-muted">Selection</Text>
          <Text className="text-base font-semibold text-slate-ink">
            {filtered.length} entries · {filteredMinutes} min · {filteredDistance.toFixed(1)} mi
          </Text>
        </View>
      </Card>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="rounded-duo-lg border-2 border-duo-border bg-white p-3 shadow-sm">
            <TimelineCard
              icon="🧭"
              title={`${petById[item.petId] ?? 'Pack'} — ${item.type}`}
              subtitle={formatDateTime(item.dateISO)}
              meta={`${item.durationMinutes ?? 0} min · ${(item.distanceMi ?? 0).toFixed(1)} mi${
                item.notes ? ` · ${item.notes}` : ''
              }`}
              badge={item.type}
            />
            {editingId === item.id ? (
              <Card variant="nested" className="mt-2">
                <Text className="text-sm font-semibold text-slate-ink">Edit activity entry</Text>
                <TextInput
                  value={editDuration}
                  onChangeText={setEditDuration}
                  placeholder="Duration (min)"
                  keyboardType="numeric"
                  className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                />
                <TextInput
                  value={editDistance}
                  onChangeText={setEditDistance}
                  placeholder="Distance (mi)"
                  keyboardType="decimal-pad"
                  className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                />
                <TextInput
                  value={editNotes}
                  onChangeText={setEditNotes}
                  placeholder="Notes"
                  className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                />
                {editError ? <Text className="mt-2 text-xs text-rose-500">{editError}</Text> : null}
                <View className="mt-2 flex-row gap-2">
                  <PrimaryButton
                    label="Save"
                    className="flex-1"
                    onPress={() => {
                      void saveEdit(item.id);
                    }}
                  />
                  <TouchableOpacity
                    className="flex-1 rounded-2xl border-2 border-duo-border px-3 py-2"
                    onPress={() => setEditingId(null)}
                  >
                    <Text className="text-center text-sm font-semibold text-slate-ink">Cancel</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ) : (
              <View className="mt-2 flex-row gap-2 border-t border-duo-border pt-2">
                <TouchableOpacity
                  className="rounded-pill border-2 border-duo-border px-3 py-2"
                  onPress={() => beginEdit(item.id)}
                >
                  <Text className="text-xs font-semibold text-slate-ink">Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="rounded-pill border-2 border-duo-border px-3 py-2"
                  onPress={() => confirmRemoveActivity(item.id)}
                >
                  <Text className="text-xs font-semibold text-slate-ink">Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: listBottomPad }}
        ItemSeparatorComponent={ActivityListSeparator}
        ListEmptyComponent={
          <Card>
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={52} />
              <Text className="flex-1 text-sm text-slate-muted">No adventures match these filters.</Text>
            </View>
          </Card>
        }
      />
      <TouchableOpacity className="mt-3" onPress={() => navigation.goBack()}>
        <TimelineCard
          icon="↩️"
          accentColor="#5BC8F5"
          title="Back to Activity Overview"
          subtitle="Return to live tracker"
        />
      </TouchableOpacity>
    </ScreenContainer>
  );
}

export default ActivityHistoryScreen;


