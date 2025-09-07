
"use client";

import { create } from "zustand";
import { getMedicinesFromFirestore, addMedicineToFirestore, updateMedicineInFirestore } from "@/lib/firebase/medicines";
import type { Medicine, NewMedicine, UpdateMedicine } from "@/types/medicine";

interface MedicineState {
  medicines: Medicine[];
  loading: boolean;
  error: string | null;
  fetchMedicines: () => Promise<void>;
  addMedicine: (medicine: NewMedicine) => Promise<Medicine | null>;
  updateMedicine: (id: string, updatedMedicine: UpdateMedicine) => Promise<Medicine | null>;
}

export const useMedicineStore = create<MedicineState>((set, get) => ({
  medicines: [],
  loading: true,
  error: null,
  fetchMedicines: async () => {
    try {
      set({ loading: true, error: null });
      const medicines = await getMedicinesFromFirestore();
      set({ medicines, loading: false });
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      set({ error: errorMessage, loading: false });
    }
  },
  addMedicine: async (newMedicineData) => {
    set({ loading: true });
    try {
      const newMedicine = await addMedicineToFirestore(newMedicineData);
      set((state) => ({ 
        medicines: [...state.medicines, newMedicine],
        loading: false 
      }));
      return newMedicine;
    } catch (error) {
      console.error(error);
       set({ loading: false });
      return null;
    }
  },
  updateMedicine: async (id, updatedData) => {
    set({ loading: true });
    try {
      const updatedMedicine = await updateMedicineInFirestore(id, updatedData);
      set((state) => ({
        medicines: state.medicines.map((med) =>
          med.id === id ? { ...med, ...updatedMedicine } : med
        ),
        loading: false,
      }));
       return { ...updatedData, id } as Medicine;
    } catch (error) {
      console.error(error);
      set({ loading: false });
      return null;
    }
  },
}));

// Initialize the store
useMedicineStore.getState().fetchMedicines();
