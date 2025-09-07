
// src/lib/firebase/seed.ts
import { collection, writeBatch, getDocs, query } from 'firebase/firestore';
import { db } from './config';
import MOCK_DATA from '../MOCK_DATA.json';

async function seedDatabase() {
  const medicinesCollection = collection(db, 'medicines');
  const q = query(medicinesCollection);
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    console.log('Database is empty. Seeding with mock data...');
    const batch = writeBatch(db);
    MOCK_DATA.forEach((medicineData) => {
      // Create a new document reference with a new auto-generated ID
      const docRef = doc(medicinesCollection);
      batch.set(docRef, medicineData);
    });
    await batch.commit();
    console.log('Database seeded successfully!');
  } else {
    console.log('Database already contains data. Skipping seed.');
  }
}

seedDatabase().catch(err => console.error("Error seeding database:", err));
