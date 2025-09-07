
import {
  getAuth,
  onAuthStateChanged as onFirebaseAuthStateChanged,
  User,
  signInWithEmailAndPassword as firebaseSignIn,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { db, app } from './config'; // Correct import
import { UserProfile } from '@/types/user';

const auth = getAuth(app);

export function onAuthChanged(callback: (user: User | null) => void) {
  return onFirebaseAuthStateChanged(auth, callback);
}

export async function getUser(uid: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }
  return null;
}

export async function createUserProfile(
  uid: string,
  data: Omit<UserProfile, 'uid'>
) {
  const userRef = doc(db, 'users', uid);
  return setDoc(userRef, { uid, ...data, role: 'user' }); // Default role
}

export async function getUsers(): Promise<UserProfile[]> {
  const usersCollection = collection(db, 'users');
  const usersSnapshot = await getDocs(usersCollection);
  return usersSnapshot.docs.map((doc) => doc.data() as UserProfile);
}

export async function updateUserRole(uid: string, role: 'admin' | 'user') {
  const userRef = doc(db, 'users', uid);
  return updateDoc(userRef, { role });
}

export async function signInWithEmailAndPassword(email: string, pass: string) {
  return firebaseSignIn(auth, email, pass);
}
