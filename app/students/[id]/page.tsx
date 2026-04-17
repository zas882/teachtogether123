'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getStudentPool } from '@/lib/mockApi/storage';

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  const student = getStudentPool().find((entry) => entry.id === params.id);
  if (!student) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl p-4 py-8 md:p-8">
        <Card>
          <h1 className="text-xl font-bold text-slate-900">Student not found</h1>
          <Link href="/dashboard?tab=classroom-support" className="mt-4 inline-block">
            <Button>Back to Classroom Support</Button>
          </Link>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl p-4 py-8 md:p-8">
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">{student.name}</h1>
        <p className="text-sm text-slate-600">
          {student.university} - {student.major}
        </p>
        <p className="mt-3 text-sm text-slate-700">{student.bio}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {student.skills.map((skill) => (
            <Badge key={skill} className="bg-slate-100 text-slate-700">
              {skill}
            </Badge>
          ))}
        </div>
        <div className="mt-4">
          <Link href="/dashboard?tab=classroom-support">
            <Button>Back to Classroom Support</Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
