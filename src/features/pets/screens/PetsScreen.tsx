import { useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import PetProfileCard from '@/components/cards/PetProfileCard';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import {
  createPet as createPetRemote,
  deletePet as deletePetRemote,
  updatePet as updatePetRemote,
} from '@/services/pets';
import { useAppStore } from '@/state/appStore';
import type { PetsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<PetsStackParamList, 'PetsList'>;

const medsStatuses = {
  bailey: 'Meds due Friday',
  meiomi: 'All set this week',
} as Record<string, string>;

export function PetsScreen({ navigation }: Props) {
  const pets = useAppStore((state) => state.pets);
  const medicalRecords = useAppStore((state) => state.medicalRecords);
  const authUser = useAppStore((state) => state.authUser);
  const setActivePet = useAppStore((state) => state.setActivePet);
  const upsertPet = useAppStore((state) => state.upsertPet);
  const addPet = useAppStore((state) => state.addPet);
  const updatePetLocal = useAppStore((state) => state.updatePet);
  const deletePetLocal = useAppStore((state) => state.deletePet);
  const [showCreate, setShowCreate] = useState(false);
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    breed: '',
    birthday: '',
    weightLbs: '',
    notes: '',
    avatar: '',
  });

  const currentEditPet = pets.find((pet) => pet.id === editingPetId) ?? null;

  const resetForm = () => {
    setForm({ name: '', breed: '', birthday: '', weightLbs: '', notes: '', avatar: '' });
    setError(null);
  };

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!form.breed.trim()) return 'Breed is required.';
    if (!form.birthday.trim()) return 'Birthday is required (YYYY-MM-DD).';
    const weight = Number(form.weightLbs);
    if (Number.isNaN(weight) || weight <= 0) return 'Weight must be greater than zero.';
    return null;
  };

  const handleCreate = async () => {
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    const petInput = {
      name: form.name,
      breed: form.breed,
      birthday: form.birthday,
      weightLbs: Number(form.weightLbs),
      notes: form.notes,
      avatar: form.avatar,
    };
    if (authUser?.id) {
      try {
        const created = await createPetRemote(authUser.id, {
          ...petInput,
          avatar:
            petInput.avatar?.trim() ||
            'https://images.unsplash.com/photo-1548192759-98c07c6632ce?auto=format&fit=crop&w=900&q=80',
          color: 'Unknown',
          sex: 'female',
          gallery: [],
          achievements: [],
          level: 1,
          title: 'New Pup',
          points: 0,
          hometown: 'Unknown',
          favoriteParks: [],
          healthRecords: [],
        });
        upsertPet(created);
        setActivePet(created.id);
      } catch {
        setError('Unable to create pet in Supabase.');
        return;
      }
    } else {
      addPet(petInput);
    }
    resetForm();
    setShowCreate(false);
  };

  const handleStartEdit = (petId: string) => {
    const pet = pets.find((item) => item.id === petId);
    if (!pet) return;
    setEditingPetId(petId);
    setForm({
      name: pet.name,
      breed: pet.breed,
      birthday: pet.birthday,
      weightLbs: String(pet.weightLbs),
      notes: pet.notes,
      avatar: pet.avatar,
    });
    setError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingPetId) return;
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    const updates = {
      name: form.name,
      breed: form.breed,
      birthday: form.birthday,
      weightLbs: Number(form.weightLbs),
      notes: form.notes,
      avatar: form.avatar,
    };
    if (authUser?.id) {
      try {
        const updated = await updatePetRemote(authUser.id, editingPetId, updates);
        upsertPet(updated);
      } catch {
        setError('Unable to save pet changes to Supabase.');
        return;
      }
    } else {
      updatePetLocal(editingPetId, updates);
    }
    resetForm();
    setEditingPetId(null);
  };

  const handleDeletePet = async (petId: string) => {
    if (authUser?.id) {
      try {
        await deletePetRemote(authUser.id, petId);
      } catch {
        setError('Unable to delete pet from Supabase.');
        return;
      }
    }
    deletePetLocal(petId);
  };
  const confirmDeletePet = (petId: string) => {
    Alert.alert('Delete pet profile?', 'This pet profile will be removed from your current account context.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void handleDeletePet(petId);
        },
      },
    ]);
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Pets" subtitle="Manage your pet profiles" />
      <PetSwitcher />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Pet Management</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">Profiles, details, and care records</Text>
        <Text className="mt-1 text-sm text-slate-muted">
          Keep each pet profile complete and easy to review.
        </Text>
      </Card>
      <SectionHeader
        title="Your Crew"
        subtitle="Create and manage pet profiles"
        actionLabel={showCreate ? 'Close' : 'Add pet'}
        onActionPress={() => {
          setShowCreate((prev) => !prev);
          setEditingPetId(null);
          resetForm();
        }}
      />
      {(showCreate || editingPetId) ? (
        <Card className="mb-4 border-sky-brand/20">
          <Text className="text-base font-semibold text-slate-ink">
            {editingPetId ? `Edit ${currentEditPet?.name ?? 'Pet'} profile` : 'Create pet profile'}
          </Text>
          <TextInput
            value={form.name}
            onChangeText={(value) => setForm((prev) => ({ ...prev, name: value }))}
            placeholder="Name"
            className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.breed}
            onChangeText={(value) => setForm((prev) => ({ ...prev, breed: value }))}
            placeholder="Breed"
            className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.birthday}
            onChangeText={(value) => setForm((prev) => ({ ...prev, birthday: value }))}
            placeholder="Birthday (YYYY-MM-DD)"
            className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.weightLbs}
            onChangeText={(value) => setForm((prev) => ({ ...prev, weightLbs: value }))}
            placeholder="Weight (lbs)"
            keyboardType="numeric"
            className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.notes}
            onChangeText={(value) => setForm((prev) => ({ ...prev, notes: value }))}
            placeholder="Notes"
            className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.avatar}
            onChangeText={(value) => setForm((prev) => ({ ...prev, avatar: value }))}
            placeholder="Avatar URL (MVP placeholder for upload)"
            className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
          />
          {error ? <Text className="mt-2 text-xs text-rose-500">{error}</Text> : null}
          <View className="mt-3 flex-row gap-2">
            <PrimaryButton
              className="flex-1"
              label={editingPetId ? 'Save pet profile' : 'Create pet profile'}
              onPress={editingPetId ? handleSaveEdit : handleCreate}
            />
            {editingPetId ? (
              <TouchableOpacity
                className="flex-1 rounded-2xl border border-slate-border px-3 py-3"
                onPress={() => {
                  setEditingPetId(null);
                  resetForm();
                }}
              >
                <Text className="text-center text-sm font-semibold text-slate-ink">Cancel</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </Card>
      ) : null}
      <SectionHeader title="Pet Profiles" subtitle="Tap a card for details" />
      <FlatList
        data={pets}
        keyExtractor={(pet) => pet.id}
        renderItem={({ item }) => (
          <View>
            <PetProfileCard
              pet={item}
              medsStatus={
                medsStatuses[item.id] ??
                `${medicalRecords.filter((record) => record.petId === item.id).length} health records`
              }
              onPress={() => {
                setActivePet(item.id);
                navigation.navigate('PetDetail', { petId: item.id });
              }}
            />
            <View className="mb-4 -mt-2 flex-row gap-2">
              <TouchableOpacity
                className="rounded-pill border border-slate-border bg-white px-3 py-2"
                onPress={() => handleStartEdit(item.id)}
              >
                <Text className="text-xs font-semibold text-slate-ink">Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-pill border border-slate-border bg-white px-3 py-2"
                onPress={() => confirmDeletePet(item.id)}
              >
                <Text className="text-xs font-semibold text-slate-ink">Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListFooterComponent={
          <Card className="border-dashed bg-slate-surface">
            <Text className="text-base font-semibold text-slate-ink">
              Add another pet
            </Text>
            <Text className="text-slate-muted">
              Use the Add pet button for a quick profile with avatar URL placeholder.
            </Text>
          </Card>
        }
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      />
    </ScreenContainer>
  );
}

export default PetsScreen;


