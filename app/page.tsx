'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCurrentRole, saveCurrentRole } from '@/lib/mockApi/storage';

export default function LandingPage() {
  const router = useRouter();
  const [role, setRole] = useState<'teacher' | 'student' | null>(null);

  useEffect(() => {
    setRole(getCurrentRole());
  }, []);

  const chooseRole = (nextRole: 'teacher' | 'student') => {
    saveCurrentRole(nextRole);
    router.push(nextRole === 'teacher' ? '/onboarding' : '/student/onboarding');
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center p-6">
      <Card className="grid gap-8 bg-white/95 p-8 md:grid-cols-2 md:p-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Teach Together</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">Coordinate real classroom support, not just browse it</h1>
          <p className="mt-4 text-slate-600">
            Teach Together now supports both sides of the relationship: teachers can request help and collaborate, and college students can find matched opportunities, commit, and stay organized.
          </p>
          <div className="mt-7 space-y-3">
            <p className="text-sm font-semibold text-slate-900">Who are you joining as?</p>
            <div className="flex flex-wrap gap-3">
              <Button className="h-11 px-6 text-base" onClick={() => chooseRole('teacher')}>
                Teacher
              </Button>
              <Button variant="secondary" className="h-11 px-6 text-base" onClick={() => chooseRole('student')}>
                Student
              </Button>
            </div>
            {role ? (
              <button
                type="button"
                className="text-sm text-teal-700 underline"
                onClick={() => router.push(role === 'teacher' ? '/dashboard' : '/student/dashboard')}
              >
                Continue as saved role: {role}
              </button>
            ) : null}
          </div>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-teal-100 via-amber-50 to-cyan-100 p-5">
          <div className="space-y-3 text-sm text-slate-700">
            <p className="rounded-lg bg-white/85 p-3">1. Pick your role and set your support profile</p>
            <p className="rounded-lg bg-white/85 p-3">2. Get ranked matches with visible fit scores</p>
            <p className="rounded-lg bg-white/85 p-3">3. Chat, commit to support sessions, and stay organized</p>
          </div>
        </div>
      </Card>
    </main>
  );
}
