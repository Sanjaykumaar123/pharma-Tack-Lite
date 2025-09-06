
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword as firebaseSignIn,
  signOut,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { app, db } from '../firebase';
import { createUserProfile } from './users';

export const auth = getAuth(app);

export type Role = "customer" | "manufacturer" | "admin";

interface SignUpPayload {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: Role;
}

// ========================================================
// SIGN UP
// ========================================================
export async function signUpWithEmailAndPassword({ email, password, firstName, lastName, role }: SignUpPayload): Promise<User> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // After creating the user, save their role and other info in Firestore
    await createUserProfile(user.uid, {
        email,
        firstName,
        lastName,
        role
    });

    return user;
  } catch (error: any) {
    // Provide more user-friendly error messages
    switch (error.code) {
      case 'auth/email-already-in-use':
        throw new Error('This email address is already in use.');
      case 'auth/invalid-email':
        throw new Error('Please enter a valid email address.');
      case 'auth/weak-password':
        throw new Error('The password is too weak. Please choose a stronger password.');
      default:
        throw new Error('An unexpected error occurred during sign up. Please try again.');
    }
  }
}

// ========================================================
// SIGN IN
// ========================================================
export async function signInWithEmailAndPassword(email: string, password: string): Promise<User> {
   let userCredential;
   try {
    userCredential = await firebaseSignIn(auth, email, password);
  } catch (error: any) {
     // Handle Firebase-specific auth errors first
    switch (error.code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        throw new Error('Invalid email or password.');
      case 'auth/invalid-email':
        throw new Error('Please enter a valid email address.');
      default:
        // This will catch other unexpected Firebase errors
        throw new Error('An unexpected error occurred during login. Please try again.');
    }
  }
    
  const user = userCredential.user;
  return user;
}


// ========================================================
// SIGN OUT
// ========================================================
export async function signOutUser(): Promise<void> {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Error signing out:", error);
        throw new Error("Failed to sign out.");
    }
}
