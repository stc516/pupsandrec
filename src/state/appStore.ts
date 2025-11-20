import { create } from 'zustand';
import { samplePets } from '@/data/samplePets';
import type { PetProfile } from '@/types/pet';

type ThemeMode = 'light' | 'dark' | 'system';

type AppState = {
  pets: PetProfile[];
  activePetId: string;
  theme: ThemeMode;
  setActivePet: (id: string) => void;
  setTheme: (mode: ThemeMode) => void;
  upsertPet: (pet: PetProfile) => void;
};

export const useAppStore = create<AppState>((set) => ({
  pets: samplePets,
  activePetId: samplePets[0]?.id ?? '',
  theme: 'system',
  setActivePet: (id) => set({ activePetId: id }),
  setTheme: (mode) => set({ theme: mode }),
  upsertPet: (pet) =>
    set((state) => {
      const existingIndex = state.pets.findIndex(({ id }) => id === pet.id);
      if (existingIndex >= 0) {
        const nextPets = [...state.pets];
        nextPets[existingIndex] = pet;
        return { pets: nextPets };
      }
      return { pets: [...state.pets, pet] };
    }),
}));

