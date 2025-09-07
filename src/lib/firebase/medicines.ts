
import { 
    collection, 
    getDocs, 
    addDoc, 
    doc, 
    updateDoc, 
    serverTimestamp,
    query,
    orderBy,
    getDoc
} from 'firebase/firestore';
import { db } from './config';
import type { Medicine, NewMedicine, UpdateMedicine } from '@/types/medicine';

const medicinesCollection = collection(db, 'medicines');

// Helper to determine stock status
const getStockStatus = (quantity: number): Medicine['stockStatus'] => {
    if (quantity <= 0) return 'Out of Stock';
    if (quantity <= 50) return 'Low Stock';
    return 'In Stock';
};

// ========================================================
// READ
// ========================================================
export async function getMedicinesFromFirestore(): Promise<Medicine[]> {
    try {
        const q = query(medicinesCollection, orderBy('name', 'asc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                stockStatus: getStockStatus(data.quantity)
            } as Medicine;
        });
    } catch (error) {
        console.error("Error fetching medicines from Firestore: ", error);
        throw new Error("Could not fetch medicines.");
    }
}

// ========================================================
// CREATE
// ========================================================
export async function addMedicineToFirestore(payload: NewMedicine): Promise<Medicine> {
    try {
        const docData = {
            ...payload,
            supplyChainStatus: 'At Manufacturer',
            onChain: false, // Simulating initial off-chain state
            createdAt: serverTimestamp(),
            history: [
                {
                    timestamp: new Date().toISOString(),
                    action: 'CREATED',
                    changes: 'Batch registered in the database.'
                }
            ]
        };

        const docRef = await addDoc(medicinesCollection, docData);

        // Simulate on-chain confirmation delay
        setTimeout(() => {
            const medicineDoc = doc(db, 'medicines', docRef.id);
            updateDoc(medicineDoc, { onChain: true });
        }, 2000);

        return {
            id: docRef.id,
            ...docData,
            stockStatus: getStockStatus(payload.quantity)
        } as Medicine;

    } catch (error) {
        console.error("Error adding medicine to Firestore: ", error);
        throw new Error("Could not add medicine.");
    }
}


// ========================================================
// UPDATE
// ========================================================
export async function updateMedicineInFirestore(id: string, payload: UpdateMedicine): Promise<Partial<Medicine>> {
     try {
        const medicineDocRef = doc(db, 'medicines', id);

        const updatedPayload: Record<string, any> = { ...payload };

        // Get the current document to compare changes for history
        const originalDocSnap = await getDoc(medicineDocRef);
        const originalData = originalDocSnap.data();

        // Add a new history entry
        if (originalData) {
            const changes = Object.entries(payload).map(([key, value]) => {
                if (value !== undefined && originalData[key] !== value) {
                     return `${key} updated`;
                }
                return null;
            }).filter(Boolean).join(', ');
            
            if (changes) {
                const existingHistory = originalData.history || [];
                updatedPayload.history = [
                    ...existingHistory,
                    {
                        timestamp: new Date().toISOString(),
                        action: 'UPDATED',
                        changes: changes
                    }
                ];
            }
        }


        await updateDoc(medicineDocRef, updatedPayload);

        // Simulate on-chain confirmation
        updateDoc(medicineDocRef, { onChain: false });
        setTimeout(() => {
            updateDoc(medicineDocRef, { onChain: true });
        }, 1500);

        const updatedDoc = { ...originalData, ...updatedPayload };

        return { 
            ...updatedPayload, 
            stockStatus: updatedPayload.quantity !== undefined 
                ? getStockStatus(updatedPayload.quantity) 
                : getStockStatus(originalData?.quantity || 0)
        } as Partial<Medicine>;

    } catch (error) {
        console.error("Error updating medicine in Firestore: ", error);
        throw new Error("Could not update medicine.");
    }
}
