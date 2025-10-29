
'use server';

import { z } from 'zod';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { getSdks } from '@/firebase';
import { initializeApp, getApps } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';

// A schema for validating the form data.
const NameSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).max(50, { message: 'Name cannot be longer than 50 characters.'}),
  userId: z.string().min(1, { message: 'User ID is required.' }),
});

// This server action saves a new name to Firestore.
export async function saveName(prevState: any, formData: FormData) {
  // 1. Validate the form data.
  const validatedFields = NameSchema.safeParse({
    name: formData.get('name'),
    userId: formData.get('userId'),
  });

  // If validation fails, return the error messages.
  if (!validatedFields.success) {
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return {
      message: fieldErrors.name?.[0] || fieldErrors.userId?.[0] || 'Invalid input.',
      success: false,
    };
  }

  const { name, userId } = validatedFields.data;

  try {
    // 2. Get the Firestore instance.
    // We must initialize the app here on the server to get the credentials.
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const { firestore } = getSdks(app);
    
    // 3. Get a reference to the subcollection for the user.
    const collectionRef = collection(firestore, 'users', userId, 'name_entries');
    
    // 4. Add the new document to the subcollection.
    await addDoc(collectionRef, {
      name: name,
      createdAt: serverTimestamp(),
    });
    
    // 5. Revalidate the page to show the new name.
    revalidatePath('/');

    // 6. Return a success message.
    return {
      message: `Successfully saved "${name}"!`,
      success: true,
    };
  } catch (error) {
    console.error("Error saving name: ", error);
    // Return a specific error message if the write fails.
    return {
      message: 'Failed to save name to the database. Please check permissions.',
      success: false,
    };
  }
}
