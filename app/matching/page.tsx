'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { matchTeachers } from '@/lib/mockApi/matchTeachers';
import { getTeacherPool, getTeacherProfile, saveTeam } from '@/lib/mockApi/storage';
import { Team } from '@/lib/types';

export default function MatchingPage() {
  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<Team | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const teacher = getTeacherProfile();
      const pool = getTeacherPool();
      const members = matchTeachers(teacher, pool, 4);
      const computed: Team = {
        id: 'team-1',
        name: 'Team Longhorn',
        members
      };
      saveTeam(computed);
      setTeam(computed);
      setLoading(false);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl p-4 py-8 md:p-8">
      <Card className="mx-auto max-w-3xl p-6 md:p-8">
        {loading ? (
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Finding your team...</h1>
            <p className="mt-2 text-sm text-slate-600">
              Matching you with teachers in Texas with similar context...
            </p>
            <div className="mt-6 space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-20 w-full" />
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your Teaching Team</h1>
            <p className="mt-1 text-sm text-slate-600">Top matched teachers for your context.</p>

            <div className="mt-5 space-y-3">
              {team?.members.map((member) => (
                <div key={member.teacher.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{member.teacher.fullName}</p>
                      <p className="text-sm text-slate-600">
                        {member.teacher.school} - {member.teacher.gradeLevels.join(', ')} - {member.teacher.subjects.join(', ')}
                      </p>
                    </div>
                    <Badge>{member.score}% match</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {member.tags.map((tag) => (
                      <Badge key={tag} className="bg-slate-100 text-slate-700">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  {member.explanation ? <p className="mt-2 text-sm text-slate-600">{member.explanation}</p> : null}
                </div>
              ))}
            </div>

            <Link href="/dashboard?tab=team" className="mt-6 inline-block">
              <Button className="h-11 px-5">Go to Team Dashboard</Button>
            </Link>
          </div>
        )}
      </Card>
    </main>
  );
}
