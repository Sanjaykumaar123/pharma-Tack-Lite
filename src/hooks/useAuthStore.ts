
"use client";

import { create } from 'zustand';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Role } from '@/lib/firebase/auth';

interface AuthUser {
    uid: string;
    email: string;
    role: Role;
    firstName?: string;
    lastName?: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  clearUser: () => void;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            loading: true,
            setUser: (user) => set({ user: user, loading: false }),
            clearUser: () => set({ user: null, loading: false }),
             _hasHydrated: false,
            setHasHydrated: (state) => {
                set({
                _hasHydrated: state
                });
            }
        }),
        {
            name: 'pharmatrack-auth-storage',
            storage: createJSONStorage(() => sessionStorage),
             onRehydrateStorage: () => (state) => {
                if(state) state.setHasHydrated(true);
            }
        }
    )
);


// This function listens to Firebase's auth state changes
// and keeps our Zustand store in sync.
export const initializeAuthListener = () => onAuthStateChanged(auth, async (firebaseUser: User | null) => {
    const { setUser, clearUser } = useAuthStore.getState();
    if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email!,
                role: userData.role || 'customer',
                firstName: userData.firstName,
                lastName: userData.lastName,
            });
        } else {
             setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email!,
                role: 'customer',
            });
        }
    } else {
        clearUser();
    }
});
