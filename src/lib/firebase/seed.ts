
"use server";

import { collection, doc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import mockData from '../../../MOCK_DATA.json';
import type { Medicine } from '@/types/medicine';

export async function seedDatabase() {
    const medicinesCollection = collection(db, 'medicines');
    const batch = writeBatch(db);

    mockData.forEach((medicine) => {
        const docRef = doc(medicinesCollection, medicine.id);
        
        const data = {
            name: medicine.name,
            manufacturer: medicine.manufacturer,
            batchNo: medicine.batchNo,
            mfgDate: medicine.mfgDate,
            expDate: medicine.expDate,
            price: medicine.price,
            onChain: medicine.onChain,
            description: medicine.description,
            supplyChainStatus: medicine.supplyChainStatus,
            history: medicine.history || [],
            quantity: medicine.quantity,
            listingStatus: 'Approved' // Set default status to Approved for seeded data
        };

        batch.set(docRef, data);
    });

    try {
        await batch.commit();
        console.log("Database seeded successfully!");
        return { success: true, message: "Database seeded successfully!" };
    } catch (error) {
        console.error("Error seeding database: ", error);
        return { success: false, message: "Failed to seed database." };
    }
}
