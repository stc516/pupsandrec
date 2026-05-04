import { useEffect, useMemo, useState } from 'react';
import { Alert, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import {
  createJournalEntry,
  deleteJournalEntry as deleteJournalEntryRemote,
  hydrateJournalCache,
  updateJournalEntry as updateJournalEntryRemote,
} from '@/services/journal';
import { useAppStore } from '@/state/appStore';
import type { JournalStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalList'>;

const toDisplayTimestamp = (timestamp: string) => {
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return timestamp;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const excerpt = (value: string) => {
  const normalized = value.trim();
  if (normalized.length <= 110) return normalized;
  return `${normalized.slice(0, 107)}...`;
};

export function JournalScreen({ navigation }: Props) {
  const authUser = useAppStore((state) => state.authUser);
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const entries = useAppStore((state) => state.journalEntries);
  const addJournalEntryLocal = useAppStore((state) => state.addJournalEntry);
  const upsertJournalEntry = useAppStore((state) => state.upsertJournalEntry);
  const updateJournalEntryLocal = useAppStore((state) => state.updateJournalEntry);
  const deleteJournalEntryLocal = useAppStore((state) => state.deleteJournalEntry);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    body: '',
    mood: '',
    tags: '',
    shared: false,
  });

  useEffect(() => {
    if (!authUser?.id) return;
    void hydrateJournalCache(authUser.id).catch(() => {
      setError('Could not refresh journal entries.');
    });
  }, [authUser?.id]);

  const petsById = useMemo(
    () =>
      pets.reduce<Record<string, string>>((acc, pet) => {
        acc[pet.id] = pet.name;
        return acc;
      }, {}),
    [pets],
  );

  const sortedEntries = useMemo(
    () =>
      [...entries]
        .filter((entry) =>
          petContextMode === 'all' ? true : activePetId ? entry.petId === activePetId : true,
        )
        .sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        ),
    [activePetId, entries, petContextMode],
  );

  const resetForm = () => {
    setForm({
      title: '',
      body: '',
      mood: '',
      tags: '',
      shared: false,
    });
    setEditingId(null);
    setError(null);
  };

  const startCreate = () => {
    resetForm();
    setIsComposerOpen(true);
  };

  const startEdit = (entryId: string) => {
    const entry = entries.find((item) => item.id === entryId);
    if (!entry) return;
    setForm({
      title: entry.title,
      body: entry.body,
      mood: entry.mood,
      tags: entry.tags.join(', '),
      shared: entry.shared,
    });
    setEditingId(entryId);
    setError(null);
    setIsComposerOpen(true);
  };

  const saveEntry = async () => {
    const title = form.title.trim();
    const body = form.body.trim();
    const mood = form.mood.trim() || 'General';
    const petId = activePetId || pets[0]?.id || '';
    if (!petId) {
      setError('Add a pet first so entries have a profile.');
      return;
    }
    if (!title) {
      setError('Title is required.');
      return;
    }
    if (!body) {
      setError('Entry body is required.');
      return;
    }
    const tags = form.tags
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (editingId) {
      if (authUser?.id) {
        try {
          const updated = await updateJournalEntryRemote(authUser.id, editingId, {
            title,
            body,
            mood,
            tags,
            shared: form.shared,
            timestamp: new Date().toISOString(),
          });
          upsertJournalEntry(updated);
        } catch {
          setError('Could not update entry in Supabase.');
          return;
        }
      } else {
        updateJournalEntryLocal(editingId, {
          title,
          body,
          mood,
          tags,
          shared: form.shared,
          timestamp: new Date().toISOString(),
        });
      }
    } else if (authUser?.id) {
      try {
        const created = await createJournalEntry(authUser.id, {
          petId,
          title,
          body,
          mood,
          tags,
          shared: form.shared,
          timestamp: new Date().toISOString(),
        });
        upsertJournalEntry(created);
      } catch {
        setError('Could not create entry in Supabase.');
        return;
      }
    } else {
      addJournalEntryLocal({
        petId,
        title,
        body,
        mood,
        tags,
        shared: form.shared,
        timestamp: new Date().toISOString(),
      });
    }

    resetForm();
    setIsComposerOpen(false);
  };

  const removeEntry = async (entryId: string) => {
    if (authUser?.id) {
      try {
        await deleteJournalEntryRemote(authUser.id, entryId);
      } catch {
        setError('Could not delete entry from Supabase.');
        return;
      }
    }
    deleteJournalEntryLocal(entryId);
    if (editingId === entryId) {
      resetForm();
    }
  };
  const confirmRemoveEntry = (entryId: string) => {
    Alert.alert('Delete journal entry?', 'This entry will be removed from your journal.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeEntry(entryId);
        },
      },
    ]);
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader
        title="Journal"
        subtitle={petContextMode === 'all' ? 'Pack-wide moments' : 'Capture daily highlights'}
      />
      <PetSwitcher />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Memory Log</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">Keep stories, moods, and milestones together</Text>
        <Text className="mt-1 text-sm text-slate-muted">
          Build a timeline you can revisit by pet or across your full pack.
        </Text>
      </Card>
      <SectionHeader
        title="Private Journal"
        subtitle={petContextMode === 'all' ? 'Pack-wide memories' : 'Memories that fuel the streak'}
        actionLabel="New Entry"
        onActionPress={startCreate}
      />
      {isComposerOpen ? (
        <Card className="mb-4 border-sky-brand/20 bg-white">
          <Text className="text-base font-semibold text-slate-ink">
            {editingId ? 'Edit journal entry' : 'Create journal entry'}
          </Text>
          <TextInput
            value={form.title}
            onChangeText={(value) => setForm((prev) => ({ ...prev, title: value }))}
            placeholder="Title"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.body}
            onChangeText={(value) => setForm((prev) => ({ ...prev, body: value }))}
            placeholder="What happened today?"
            multiline
            className="mt-2 min-h-[100px] rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.mood}
            onChangeText={(value) => setForm((prev) => ({ ...prev, mood: value }))}
            placeholder="Mood (e.g. Grateful)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.tags}
            onChangeText={(value) => setForm((prev) => ({ ...prev, tags: value }))}
            placeholder="Tags (comma separated)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <View className="mt-2 flex-row items-center justify-between rounded-2xl border-2 border-duo-border px-3 py-2">
            <Text className="text-sm font-semibold text-slate-ink">Share with feed</Text>
            <Switch
              value={form.shared}
              onValueChange={(value) => setForm((prev) => ({ ...prev, shared: value }))}
              trackColor={{ true: '#FF6B3D', false: '#FFF8F3' }}
              thumbColor="#ffffff"
            />
          </View>
          {error ? <Text className="mt-2 text-xs text-rose-500">{error}</Text> : null}
          <View className="mt-3 flex-row gap-2">
            <PrimaryButton
              label={editingId ? 'Save journal entry' : 'Create journal entry'}
              className="flex-1"
              onPress={saveEntry}
            />
            <TouchableOpacity
              className="flex-1 rounded-2xl border-2 border-duo-border px-3 py-3"
              onPress={() => {
                setIsComposerOpen(false);
                resetForm();
              }}
            >
              <Text className="text-center text-sm font-semibold text-slate-ink">Cancel</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ) : null}
      <View className="gap-3">
        {sortedEntries.map((entry) => (
          <Card key={entry.id} className="border-0">
            <TouchableOpacity onPress={() => navigation.navigate('JournalEntry', { entryId: entry.id })} activeOpacity={0.85}>
              <TimelineCard
                icon="📝"
                title={entry.title}
                subtitle={`${toDisplayTimestamp(entry.timestamp)} · ${petsById[entry.petId] ?? 'Explorer Pup'}`}
                meta={excerpt(entry.body)}
                badge={entry.shared ? 'Shared' : 'Private'}
              />
            </TouchableOpacity>
            <View className="mt-2 flex-row flex-wrap gap-2">
              {entry.tags.map((tag) => (
                <Text
                  key={tag}
                  className="rounded-pill bg-duo-card px-3 py-1 text-xs font-semibold text-slate-muted"
                >
                  #{tag}
                </Text>
              ))}
              <Text className="rounded-pill bg-sky-brand/10 px-3 py-1 text-xs font-semibold text-sky-brand">
                Mood: {entry.mood}
              </Text>
            </View>
            <View className="mt-3 flex-row gap-2 border-t border-duo-border pt-2">
              <TouchableOpacity
                className="rounded-pill border-2 border-duo-border px-3 py-2"
                onPress={() => startEdit(entry.id)}
              >
                <Text className="text-xs font-semibold text-slate-ink">Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-pill border-2 border-duo-border px-3 py-2"
                onPress={() => confirmRemoveEntry(entry.id)}
              >
                <Text className="text-xs font-semibold text-slate-ink">Delete</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))}
        {sortedEntries.length === 0 ? (
          <Card variant="soft">
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={52} />
              <View className="flex-1">
                <Text className="text-base font-semibold text-slate-ink">No adventures yet</Text>
                <Text className="mt-1 text-sm text-slate-muted">Bailey's ready when you are!</Text>
              </View>
            </View>
            <PrimaryButton label="Create journal entry" className="mt-3" onPress={startCreate} />
          </Card>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

export default JournalScreen;


