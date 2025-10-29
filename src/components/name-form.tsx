'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export function NameForm() {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { auth, firestore, user, isUserLoading } = useFirebase();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!firestore || !user) {
      toast({
        title: 'Oops!',
        description: 'Firebase is not ready. Please wait a moment and try again.',
        variant: 'destructive',
      });
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = formData.get('name') as string;

    if (!name.trim()) {
      toast({
        title: 'Oops!',
        description: 'Please enter a name.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const collectionRef = collection(firestore, 'users', user.uid, 'name_entries');
      await addDoc(collectionRef, {
        name: name,
        createdAt: serverTimestamp(),
      });
      
      toast({
        title: 'Success!',
        description: `Successfully saved "${name}"!`,
      });
      formRef.current?.reset();
    } catch (error) {
      console.error("Error saving name: ", error);
      toast({
        title: 'Oops!',
        description: 'Failed to save name. Please check permissions.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full animate-in fade-in-0 duration-500">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline">NameSaver</CardTitle>
        <CardDescription>Enter your name to save it to our database.</CardDescription>
      </CardHeader>
      <form ref={formRef} onSubmit={handleSubmit}>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="name" className="sr-only">Name</Label>
            <Input id="name" name="name" placeholder="e.g., Jane Doe" required />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSubmitting || !user} className="w-full">
            {isSubmitting ? 'Saving...' : 'Save Name'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
