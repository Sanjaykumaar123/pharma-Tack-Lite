
'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getUser, onAuthChanged } from '@/lib/firebase/auth';
import type { User } from 'firebase/auth';

interface AuthState {
  user: User | null;
  isAuthLoading: boolean;
  isHydrated: boolean;
  setUser: (user: User | null) => void;
  setIsAuthLoading: (isLoading: boolean) => void;
  listenToAuthChanges: () => () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthLoading: true,
      isHydrated: false,
      setUser: (user) => set({ user }),
      setIsAuthLoading: (isLoading) => set({ isAuthLoading: isLoading }),
      setHydrated: () => set({ isHydrated: true }),
      listenToAuthChanges: () => {
        return onAuthChanged(async (user) => {
          if (user) {
            const userProfile = await getUser(user.uid);
            set({ user: { ...user, ...userProfile } as User });
          } else {
            set({ user: null });
          }
          set({ isAuthLoading: false });
        });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => sessionStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated();
        }
      },
    }
  )
);
