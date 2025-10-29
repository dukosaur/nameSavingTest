'use client';

import { NameForm } from '@/components/name-form';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 gap-8">
      <div className="w-full max-w-md">
        <NameForm />
      </div>
    </main>
  );
}
