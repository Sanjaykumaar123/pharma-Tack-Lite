
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { Role } from "./auth";

interface UserProfile {
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
}

export async function createUserProfile(uid: string, data: UserProfile) {
    const userDocRef = doc(db, 'users', uid);
    return await setDoc(userDocRef, {
        ...data,
        createdAt: serverTimestamp(),
    });
}
