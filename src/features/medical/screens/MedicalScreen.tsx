import { useEffect, useMemo, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import {
  createMedicalRecord as createMedicalRecordRemote,
  deleteMedicalRecord as deleteMedicalRecordRemote,
  hydrateMedicalCache,
  updateMedicalRecord as updateMedicalRecordRemote,
} from '@/services/medical';
import { useAppStore } from '@/state/appStore';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Medical'>;

const medicalTypes = ['vet-visit', 'medication', 'vaccination', 'allergy', 'other'] as const;
type MedicalType = (typeof medicalTypes)[number];

const iconByType: Record<MedicalType, string> = {
  'vet-visit': '🩺',
  medication: '💊',
  vaccination: '💉',
  allergy: '🌼',
  other: '📋',
};

export function MedicalScreen({ route }: Props) {
  const authUser = useAppStore((state) => state.authUser);
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const medicalRecords = useAppStore((state) => state.medicalRecords);
  const addMedicalRecordLocal = useAppStore((state) => state.addMedicalRecord);
  const upsertMedicalRecord = useAppStore((state) => state.upsertMedicalRecord);
  const updateMedicalRecordLocal = useAppStore((state) => state.updateMedicalRecord);
  const deleteMedicalRecordLocal = useAppStore((state) => state.deleteMedicalRecord);
  const scopedPetId = route.params?.petId ?? activePetId;
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    type: 'vet-visit' as MedicalType,
    title: '',
    notes: '',
    date: new Date().toISOString().slice(0, 10),
    medication: '',
    dosage: '',
    veterinarian: '',
    attachmentsText: '',
  });

  useEffect(() => {
    if (!authUser?.id) return;
    void hydrateMedicalCache(authUser.id, scopedPetId || undefined).catch(() => {
      setError('Could not refresh medical records.');
    });
  }, [authUser?.id, scopedPetId]);

  const petsById = useMemo(
    () =>
      pets.reduce<Record<string, string>>((acc, pet) => {
        acc[pet.id] = pet.name;
        return acc;
      }, {}),
    [pets],
  );
  const records = useMemo(
    () =>
      [...medicalRecords]
        .filter((item) => (scopedPetId ? item.petId === scopedPetId : true))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [medicalRecords, scopedPetId],
  );
  const scopedPetName = scopedPetId ? petsById[scopedPetId] ?? 'Pet' : 'All pets';

  const resetForm = () => {
    setForm({
      type: 'vet-visit',
      title: '',
      notes: '',
      date: new Date().toISOString().slice(0, 10),
      medication: '',
      dosage: '',
      veterinarian: '',
      attachmentsText: '',
    });
    setEditingId(null);
    setError(null);
  };

  const beginCreate = () => {
    resetForm();
    setIsComposerOpen(true);
  };

  const beginEdit = (recordId: string) => {
    const target = records.find((item) => item.id === recordId);
    if (!target) return;
    setForm({
      type: target.type as MedicalType,
      title: target.title,
      notes: target.notes,
      date: target.date,
      medication: target.medication ?? '',
      dosage: target.dosage ?? '',
      veterinarian: target.veterinarian ?? '',
      attachmentsText: target.attachments.join(', '),
    });
    setEditingId(recordId);
    setError(null);
    setIsComposerOpen(true);
  };

  const saveRecord = async () => {
    const petId = scopedPetId || '';
    if (!petId) {
      setError('Select a pet before adding medical records.');
      return;
    }
    const title = form.title.trim();
    const notes = form.notes.trim();
    if (!title) {
      setError('Title is required.');
      return;
    }
    if (!form.date.trim()) {
      setError('Date is required.');
      return;
    }
    const attachments = form.attachmentsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (editingId) {
      const updates = {
        type: form.type,
        title,
        notes,
        date: form.date,
        medication: form.medication.trim() || undefined,
        dosage: form.dosage.trim() || undefined,
        veterinarian: form.veterinarian.trim() || undefined,
        attachments,
      };
      if (authUser?.id) {
        try {
          const updated = await updateMedicalRecordRemote(authUser.id, editingId, updates);
          upsertMedicalRecord(updated);
        } catch {
          setError('Could not update medical record in Supabase.');
          return;
        }
      } else {
        updateMedicalRecordLocal(editingId, updates);
      }
    } else {
      const payload = {
        userId: authUser?.id,
        petId,
        type: form.type,
        title,
        notes,
        date: form.date,
        medication: form.medication.trim() || undefined,
        dosage: form.dosage.trim() || undefined,
        veterinarian: form.veterinarian.trim() || undefined,
        attachments,
      };
      if (authUser?.id) {
        try {
          const created = await createMedicalRecordRemote(authUser.id, payload);
          upsertMedicalRecord(created);
        } catch {
          setError('Could not create medical record in Supabase.');
          return;
        }
      } else {
        addMedicalRecordLocal(payload);
      }
    }

    setIsComposerOpen(false);
    resetForm();
  };

  const removeRecord = async (recordId: string) => {
    if (authUser?.id) {
      try {
        await deleteMedicalRecordRemote(authUser.id, recordId);
      } catch {
        setError('Could not delete medical record from Supabase.');
        return;
      }
    }
    deleteMedicalRecordLocal(recordId);
    if (editingId === recordId) {
      setIsComposerOpen(false);
      resetForm();
    }
  };
  const confirmRemoveRecord = (recordId: string) => {
    Alert.alert('Delete medical record?', 'This record will be removed from the health timeline.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeRecord(recordId);
        },
      },
    ]);
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Medical" subtitle={`Health timeline for ${scopedPetName}`} />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Health Timeline</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">Records, meds, and vet notes in one stream</Text>
      </Card>
      <SectionHeader
        title="Health Hub"
        subtitle={`Track meds, vaccines, and vet visits for ${scopedPetName}`}
        actionLabel={isComposerOpen ? 'Close' : 'Create record'}
        onActionPress={() => {
          if (isComposerOpen) {
            setIsComposerOpen(false);
            resetForm();
            return;
          }
          beginCreate();
        }}
      />
      <Card className="border-0">
        <Text className="text-xs uppercase text-slate-muted">Utilities</Text>
        <Text className="mt-1 text-sm text-slate-ink">
          Import medical records utility can be connected here in a follow-up pass.
        </Text>
      </Card>
      {isComposerOpen ? (
        <Card className="border-sky-brand/20">
          <Text className="text-base font-semibold text-slate-ink">
            {editingId ? 'Edit medical record' : 'Create medical record'}
          </Text>
          <View className="mt-2 flex-row flex-wrap gap-2">
            {medicalTypes.map((type) => (
              <TouchableOpacity
                key={type}
                className={`rounded-pill px-3 py-1 ${
                  form.type === type ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
                }`}
                onPress={() => setForm((prev) => ({ ...prev, type }))}
              >
                <Text className="text-xs font-semibold capitalize text-slate-ink">
                  {type.replace('-', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            value={form.title}
            onChangeText={(value) => setForm((prev) => ({ ...prev, title: value }))}
            placeholder="Title"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.notes}
            onChangeText={(value) => setForm((prev) => ({ ...prev, notes: value }))}
            placeholder="Notes"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.date}
            onChangeText={(value) => setForm((prev) => ({ ...prev, date: value }))}
            placeholder="Date (YYYY-MM-DD)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.medication}
            onChangeText={(value) => setForm((prev) => ({ ...prev, medication: value }))}
            placeholder="Medication (optional)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.dosage}
            onChangeText={(value) => setForm((prev) => ({ ...prev, dosage: value }))}
            placeholder="Dosage (optional)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.veterinarian}
            onChangeText={(value) => setForm((prev) => ({ ...prev, veterinarian: value }))}
            placeholder="Veterinarian (optional)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.attachmentsText}
            onChangeText={(value) => setForm((prev) => ({ ...prev, attachmentsText: value }))}
            placeholder="Attachment URLs (comma separated)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          {error ? <Text className="mt-2 text-xs text-rose-500">{error}</Text> : null}
          <View className="mt-3 flex-row gap-2">
            <PrimaryButton
              className="flex-1"
              label={editingId ? 'Save medical record' : 'Create medical record'}
              onPress={saveRecord}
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
        {records.map((item) => (
          <Card key={item.id} className="border-0">
            <TimelineCard
              icon={iconByType[item.type as MedicalType] ?? '📋'}
              title={`${item.title} · ${petsById[item.petId] ?? 'Pack'}`}
              subtitle={`${item.date} · ${item.type.replace('-', ' ')}`}
              meta={[
                item.notes,
                item.medication ? `Medication: ${item.medication}` : '',
                item.dosage ? `Dosage: ${item.dosage}` : '',
                item.veterinarian ? `Vet: ${item.veterinarian}` : '',
                item.attachments.length > 0 ? `${item.attachments.length} attachment(s)` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
              badge="Medical"
            />
            <View className="mt-2 flex-row gap-2 border-t border-duo-border pt-2">
              <TouchableOpacity
                className="rounded-pill border-2 border-duo-border bg-white px-3 py-2"
                onPress={() => beginEdit(item.id)}
              >
                <Text className="text-xs font-semibold text-slate-ink">Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-pill border-2 border-duo-border bg-white px-3 py-2"
                onPress={() => confirmRemoveRecord(item.id)}
              >
                <Text className="text-xs font-semibold text-slate-ink">Delete</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))}
        {records.length === 0 ? (
          <Card variant="soft">
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={52} />
              <View className="flex-1">
                <Text className="text-base font-semibold text-slate-ink">No medical records yet</Text>
                <Text className="mt-1 text-sm text-slate-muted">Bailey's ready to track the good stuff.</Text>
              </View>
            </View>
            <PrimaryButton label="Create medical record" className="mt-3" onPress={beginCreate} />
          </Card>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

export default MedicalScreen;


