
"use client";

import { create } from "zustand";
import { getMedicinesFromFirestore, addMedicineToFirestore, updateMedicineInFirestore } from "@/lib/firebase/medicines";
import type { Medicine, NewMedicine, UpdateMedicine, ListingStatus } from "@/types/medicine";
import { seedDatabase } from "@/lib/firebase/seed";
import { persist, createJSONStorage } from 'zustand/middleware';

interface MedicineState {
  medicines: Medicine[];
  isInitialized: boolean;
  error?: string;
  loading: boolean;
  fetchMedicines: () => Promise<void>;
  addMedicine: (payload: NewMedicine) => Promise<Medicine | null>;
  updateMedicine: (id: string, payload: UpdateMedicine) => Promise<Medicine | null>;
  approveMedicine: (id: string) => Promise<Medicine | null>;
}

export const useMedicineStore = create<MedicineState>()(
  persist(
    (set, get) => ({
      medicines: [],
      isInitialized: false,
      error: undefined,
      loading: true,
      fetchMedicines: async () => {
          if (get().isInitialized && get().medicines.length > 0) {
              set({ loading: false });
              return;
          };
          set({ loading: true });
          try {
              let medicines = await getMedicinesFromFirestore();
              // If the database is empty, seed it and refetch
              if (medicines.length === 0) {
                  console.log("Database is empty, seeding with initial data...");
                  const seedResult = await seedDatabase();
                  if (seedResult.success) {
                      console.log("Seeding successful, refetching medicines...");
                      medicines = await getMedicinesFromFirestore();
                  } else {
                       throw new Error(seedResult.message);
                  }
              }
              set({ medicines, isInitialized: true, loading: false });
          } catch (error: any) {
              console.error("Failed to fetch medicines:", error);
              set({ error: error.message || "Failed to load medicines from the database.", loading: false, isInitialized: true });
          }
      },
      addMedicine: async (payload) => {
          set({ loading: true });
          try {
              const newMedicine = await addMedicineToFirestore(payload);
              set(state => ({
                  medicines: [newMedicine, ...state.medicines],
                  loading: false,
              }));
              return newMedicine;
          } catch (error) {
              console.error("Failed to add medicine:", error);
              set({ loading: false });
              return null;
          }
      },
      updateMedicine: async (id, payload) => {
          set({ loading: true });
          try {
              await updateMedicineInFirestore(id, payload);
              let updatedMedicine: Medicine | null = null;
              set(state => {
                  const newMedicines = state.medicines.map(med => {
                      if (med.id === id) {
                          updatedMedicine = { ...med, ...payload };
                          return updatedMedicine;
                      }
                      return med;
                  });
                  return { medicines: newMedicines };
              });
              set({ loading: false });
              return updatedMedicine;
          } catch (error) {
               console.error("Failed to update medicine:", error);
              set({ loading: false });
              return null;
          }
      },
      approveMedicine: async (id: string) => {
          set({ loading: true });
          let approvedMedicine: Medicine | null = null;
          
          const medToApprove = get().medicines.find(m => m.id === id);
          if (!medToApprove) return null;

          const updatePayload: UpdateMedicine = {
              listingStatus: 'Approved',
              history: [
                  ...(medToApprove.history || []),
                  {
                      timestamp: new Date().toISOString(),
                      action: 'APPROVED',
                      changes: 'Medicine batch approved by Admin. Now visible to customers.'
                  }
              ]
          };

          try {
            await updateMedicineInFirestore(id, updatePayload);
            
            set(state => {
                const newMedicines = state.medicines.map(med => {
                    if (med.id === id) {
                        approvedMedicine = {
                            ...med,
                            ...updatePayload
                        } as Medicine;
                        return approvedMedicine;
                    }
                    return med;
                });
                return { medicines: newMedicines, loading: false };
            });

            return approvedMedicine;

          } catch(e) {
            console.error("Failed to approve medicine", e);
            set({loading: false});
            return null;
          }
      }
    }),
    {
        name: 'medicine-storage',
        storage: createJSONStorage(() => sessionStorage),
         // Only store a subset of the state to avoid persisting large/transient data
        partialize: (state) => ({ medicines: state.medicines }),
    }
  )
);

// Automatically fetch medicines when the store is first used client-side
if (typeof window !== 'undefined') {
    useMedicineStore.getState().fetchMedicines();
}
