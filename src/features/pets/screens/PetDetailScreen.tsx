import { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { updatePet as updatePetRemote, uploadPetAvatar } from '@/services/pets';
import { hydrateMedicalCache } from '@/services/medical';
import { useAppStore } from '@/state/appStore';
import type { PetsStackParamList, RootStackParamList } from '@/navigation/types';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import { PetAvatar } from '@/components/pets/PetAvatar';

type Props = NativeStackScreenProps<PetsStackParamList, 'PetDetail'>;

const calcAge = (birthday: string) => {
  const diff = Date.now() - new Date(birthday).getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

export function PetDetailScreen({ route, navigation }: Props) {
  const { petId } = route.params;
  const authUser = useAppStore((state) => state.authUser);
  const pet = useAppStore((state) => state.pets.find((p) => p.id === petId));
  const medicalRecords = useAppStore((state) => state.medicalRecords);
  const upsertPet = useAppStore((state) => state.upsertPet);
  const updatePetLocal = useAppStore((state) => state.updatePet);
  const [isEditingPet, setIsEditingPet] = useState(false);
  const [petError, setPetError] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [petForm, setPetForm] = useState({
    name: '',
    breed: '',
    birthday: '',
    weightLbs: '',
    notes: '',
    avatar: '',
  });
  useEffect(() => {
    if (!pet) return;
    setPetForm({
      name: pet.name,
      breed: pet.breed,
      birthday: pet.birthday,
      weightLbs: String(pet.weightLbs),
      notes: pet.notes,
      avatar: pet.avatar,
    });
  }, [pet]);

  useEffect(() => {
    if (!authUser?.id || !pet?.id) return;
    void hydrateMedicalCache(authUser.id, pet.id);
  }, [authUser?.id, pet?.id]);

  const petIdInState = pet?.id ?? '';

  const petMedicalRecords = useMemo(
    () =>
      medicalRecords
        .filter((record) => record.petId === petIdInState)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [medicalRecords, petIdInState],
  );

  if (!pet) {
    return (
      <ScreenContainer>
        <Text className="text-lg font-semibold text-slate-ink">Pet not found.</Text>
      </ScreenContainer>
    );
  }

  const handleAvatarUpload = async () => {
    console.log('avatar tapped', { authUserId: authUser?.id, petId: pet.id });
    if (!authUser?.id) {
      console.log('avatar upload blocked — no authUser');
      return;
    }
    setUploadingAvatar(true);
    try {
      console.log('opening image picker...');
      const updated = await uploadPetAvatar(authUser.id, pet.id);
      console.log('upload complete, new avatar:', updated.avatar);
      upsertPet(updated);
    } catch (err: any) {
      console.log('avatar upload error:', err?.code, err?.message);
      if (err?.code !== 'E_PICKER_CANCELLED') {
        setPetError('Failed to upload photo. Please try again.');
      }
    } finally {
      setUploadingAvatar(false);
    }
  };

  const savePetDetails = async () => {
    if (!petForm.name.trim()) {
      setPetError('Name is required.');
      return;
    }
    if (!petForm.breed.trim()) {
      setPetError('Breed is required.');
      return;
    }
    const weight = Number(petForm.weightLbs);
    if (Number.isNaN(weight) || weight <= 0) {
      setPetError('Weight must be greater than zero.');
      return;
    }

    const updates = {
      name: petForm.name,
      breed: petForm.breed,
      birthday: petForm.birthday,
      weightLbs: weight,
      notes: petForm.notes,
      avatar: petForm.avatar,
    };
    if (authUser?.id) {
      try {
        const updated = await updatePetRemote(authUser.id, pet.id, updates);
        upsertPet(updated);
      } catch {
        setPetError('Unable to save pet details to Supabase.');
        return;
      }
    } else {
      updatePetLocal(pet.id, updates);
    }
    setPetError(null);
    setIsEditingPet(false);
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader title={pet.name} subtitle="Pet profile and health summary" />
      <SectionHeader
        title="Pet Profile"
        subtitle="Details and health records"
        actionLabel={isEditingPet ? 'Cancel' : 'Edit'}
        onActionPress={() => {
          setIsEditingPet((prev) => !prev);
          setPetError(null);
        }}
      />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <View className="items-center">
          <PetAvatar
            pet={pet}
            size={160}
            borderRadius={80}
            onPress={handleAvatarUpload}
            uploading={uploadingAvatar}
          />
          <Text className="mt-2 text-xs text-slate-muted">Tap to change photo</Text>
          <Text className="mt-3 text-3xl font-semibold text-slate-ink">{pet.name}</Text>
          <Text className="text-slate-muted">
            {pet.breed} · {calcAge(pet.birthday)} yrs · {pet.sex}
          </Text>
          <View className="mt-3 flex-row gap-3">
            <Text className="rounded-pill bg-duo-card px-4 py-1 text-sm text-slate-ink">
              {pet.title}
            </Text>
            <Text className="rounded-pill bg-sky-brand/10 px-4 py-1 text-sm text-sky-brand">
              {pet.points} pts
            </Text>
          </View>
        </View>
      </Card>

      {isEditingPet ? (
        <Card className="border-sky-brand/20">
          <Text className="text-base font-semibold text-slate-ink">Edit pet profile</Text>
          <TextInput
            value={petForm.name}
            onChangeText={(value) => setPetForm((prev) => ({ ...prev, name: value }))}
            placeholder="Name"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={petForm.breed}
            onChangeText={(value) => setPetForm((prev) => ({ ...prev, breed: value }))}
            placeholder="Breed"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={petForm.birthday}
            onChangeText={(value) => setPetForm((prev) => ({ ...prev, birthday: value }))}
            placeholder="Birthday (YYYY-MM-DD)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={petForm.weightLbs}
            onChangeText={(value) => setPetForm((prev) => ({ ...prev, weightLbs: value }))}
            keyboardType="numeric"
            placeholder="Weight (lbs)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={petForm.notes}
            onChangeText={(value) => setPetForm((prev) => ({ ...prev, notes: value }))}
            placeholder="Notes"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          {petError ? <Text className="mt-2 text-xs text-rose-500">{petError}</Text> : null}
          <PrimaryButton
            className="mt-3"
            label="Save pet details"
            onPress={() => {
              void savePetDetails();
            }}
          />
        </Card>
      ) : (
        <Card className="border-0">
          <View className="gap-2">
            <View className="flex-row justify-between rounded-2xl border-2 border-duo-border px-3 py-2">
              <Text className="text-sm text-slate-muted">Name</Text>
              <Text className="text-base font-semibold text-slate-ink">{pet.name}</Text>
            </View>
            <View className="flex-row justify-between rounded-2xl border-2 border-duo-border px-3 py-2">
              <Text className="text-sm text-slate-muted">Breed</Text>
              <Text className="text-base font-semibold text-slate-ink">{pet.breed}</Text>
            </View>
            <View className="flex-row justify-between rounded-2xl border-2 border-duo-border px-3 py-2">
              <Text className="text-sm text-slate-muted">Birthday</Text>
              <Text className="text-base font-semibold text-slate-ink">{pet.birthday}</Text>
            </View>
            <View className="flex-row justify-between rounded-2xl border-2 border-duo-border px-3 py-2">
              <Text className="text-sm text-slate-muted">Weight</Text>
              <Text className="text-base font-semibold text-slate-ink">{pet.weightLbs} lbs</Text>
            </View>
            <View className="rounded-2xl border-2 border-duo-border px-3 py-2">
              <Text className="text-sm text-slate-muted">Notes</Text>
              <Text className="text-base font-semibold text-slate-ink">{pet.notes || 'No notes'}</Text>
            </View>
          </View>
        </Card>
      )}

      <SectionHeader title="Health Records" subtitle="Pet-scoped health log" />
      <Card className="border-0">
        <Text className="text-sm text-slate-muted">Open Medical Hub to create, edit, or delete medical records.</Text>
        <PrimaryButton
          className="mt-3"
          label="Open medical hub"
          onPress={() => navigation.getParent<NavigationProp<RootStackParamList>>()?.navigate('Medical', { petId: pet.id })}
        />
      </Card>
      <View className="gap-3">
        {petMedicalRecords.slice(0, 3).map((record) => (
          <TimelineCard
            key={record.id}
            icon="🩺"
            title={record.title}
            subtitle={`${record.date} · ${record.type.replace('-', ' ')}`}
            meta={record.notes}
            badge="Medical"
          />
        ))}
        {petMedicalRecords.length === 0 ? (
          <Card>
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={48} />
              <Text className="flex-1 text-sm text-slate-muted">
                No health records yet. Bailey's ready when you are.
              </Text>
            </View>
          </Card>
        ) : (
          <Text className="text-xs text-slate-muted">
            Showing latest {Math.min(3, petMedicalRecords.length)} records. Open Medical Hub for full CRUD.
          </Text>
        )}
      </View>
    </ScreenContainer>
  );
}

export default PetDetailScreen;
