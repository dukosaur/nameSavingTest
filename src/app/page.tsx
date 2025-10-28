'use client';

import { NameForm } from '@/components/name-form';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function Home() {
  const { firestore, user, isUserLoading } = useFirebase();

  const namesCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'name_entries');
  }, [firestore, user]);

  const { data: names, isLoading: isLoadingNames } = useCollection(namesCollection);

  if (isUserLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <p>Loading user...</p>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 gap-8">
      <div className="w-full max-w-md">
        <NameForm />
      </div>
      <div className="w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-4">Saved Names</h2>
        {isLoadingNames && <p className="text-center">Loading names...</p>}
        {names && names.length > 0 ? (
          <ul className="list-disc pl-5">
            {names.map((nameEntry) => (
              <li key={nameEntry.id}>{nameEntry.name}</li>
            ))}
          </ul>
        ) : (
          !isLoadingNames && <p className="text-center">No names saved yet.</p>
        )}
      </div>
    </main>
  );
}
