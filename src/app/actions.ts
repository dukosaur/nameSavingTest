'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const NameSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).max(50, { message: 'Name cannot be longer than 50 characters.'}),
  userId: z.string(),
});

export async function saveName(prevState: any, formData: FormData) {
  const validatedFields = NameSchema.safeParse({
    name: formData.get('name'),
    userId: formData.get('userId'),
  });

  if (!validatedFields.success) {
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return {
      message: fieldErrors.name?.[0] || fieldErrors.userId?.[0] || 'Invalid input.',
      success: false,
    };
  }

  const { name, userId } = validatedFields.data;

  if (!userId) {
    return {
      message: 'You must be logged in to save a name.',
      success: false,
    };
  }

  try {
    const docRef = await addDoc(collection(db, 'users', userId, 'name_entries'), {
      name: name,
      createdAt: serverTimestamp(),
    });

    return {
      message: `Successfully saved "${name}"!`,
      success: true,
    };
  } catch (e) {
    console.error('Error adding document: ', e);
    return {
      message: 'Failed to save name to the database.',
      success: false,
    };
  }
}
