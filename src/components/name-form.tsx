'use client';

import { useFormStatus } from 'react-dom';
import { useEffect, useRef, useActionState, use } from 'react';
import { saveName } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

const initialState = {
  message: '',
  success: false,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  const { user } = useFirebase();

  return (
    <Button type="submit" aria-disabled={pending || !user} className="w-full">
      {pending ? 'Saving...' : 'Save Name'}
    </Button>
  );
}

export function NameForm() {
  const [state, formAction] = useActionState(saveName, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast({
          title: 'Success!',
          description: state.message,
        });
        formRef.current?.reset();
      } else {
        toast({
          title: 'Oops!',
          description: state.message,
          variant: 'destructive',
        });
      }
    }
  }, [state, toast]);

  return (
    <Card className="w-full animate-in fade-in-0 duration-500">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline">NameSaver</CardTitle>
        <CardDescription>Enter your name to save it to our database.</CardDescription>
      </CardHeader>
      <form ref={formRef} action={formAction}>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="name" className="sr-only">Name</Label>
            <Input id="name" name="name" placeholder="e.g., Jane Doe" required />
            {user && <input type="hidden" name="userId" value={user.uid} />}
          </div>
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
