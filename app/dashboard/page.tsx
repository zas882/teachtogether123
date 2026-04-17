'use client';

import { useEffect, useMemo, useState } from 'react';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TeamChat } from '@/components/team/TeamChat';
import { SharedDrive } from '@/components/team/SharedDrive';
import { StudentSupportPanel } from '@/components/students/StudentSupportPanel';
import { useToast } from '@/components/ui/toast';
import {
  consumeFlashToast,
  getLastTab,
  getTeacherProfile,
  getTeam,
  resetDemoData,
  saveLastTab
} from '@/lib/mockApi/storage';
import { StartCallModal } from '@/components/team/StartCallModal';
import { PublishedResourcesFeed } from '@/components/resources/PublishedResourcesFeed';
import { ExploreTeachersPanel } from '@/components/teachers/ExploreTeachersPanel';
import { TeamWorkspaceTools } from '@/components/team/TeamWorkspaceTools';

const tabs = [
  { id: 'team', label: 'Team' },
  { id: 'classroom-support', label: 'Classroom Support' },
  { id: 'resources', label: 'Resources' },
  { id: 'explore-teachers', label: 'Find Mentors' },
  { id: 'profile', label: 'Profile' }
] as const;

function DashboardContent() {
  const { pushToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryTab = searchParams.get('tab');

  const [teacher] = useState(() => getTeacherProfile());
  const [team] = useState(() => getTeam());
  const [tab, setTab] = useState(() => queryTab ?? getLastTab());
  const [callOpen, setCallOpen] = useState(false);
  const [teamView, setTeamView] = useState<'chat' | 'operations'>('chat');

  useEffect(() => {
    const flash = consumeFlashToast();
    if (flash) pushToast(flash);
  }, [pushToast]);

  useEffect(() => {
    if (queryTab && queryTab !== tab) {
      setTab(queryTab);
    }
  }, [queryTab, tab]);

  const setActiveTab = (next: string) => {
    setTab(next);
    saveLastTab(next);
    router.replace(`/dashboard?tab=${next}`);
  };

  const teamName = useMemo(() => team.name || 'Team Longhorn', [team.name]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl p-4 py-6 md:p-8">
      <header className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Teach Together</p>
            <h1 className="text-2xl font-bold text-slate-900">Your team: {teamName}</h1>
          </div>
          <Badge className="bg-amber-100 text-amber-800">Demo Mode</Badge>
        </div>
      </header>

      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Dashboard tabs">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              tab === item.id ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white text-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === 'team' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div>
              <p className="text-sm font-semibold text-slate-900">Team Workspace</p>
              <p className="text-sm text-slate-500">Switch between live collaboration and your team operations tools.</p>
            </div>
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setTeamView('chat')}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  teamView === 'chat' ? 'bg-teal-700 text-white' : 'text-slate-600'
                }`}
              >
                Chat
              </button>
              <button
                type="button"
                onClick={() => setTeamView('operations')}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  teamView === 'operations' ? 'bg-teal-700 text-white' : 'text-slate-600'
                }`}
              >
                Operations Hub
              </button>
            </div>
          </div>

          {teamView === 'chat' ? <TeamChat teacher={teacher} onStartCall={() => setCallOpen(true)} /> : null}

          {teamView === 'operations' ? (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <TeamWorkspaceTools />
              <SharedDrive teacherName={teacher.fullName} />
            </div>
          ) : null}
        </section>
      ) : null}

      {tab === 'classroom-support' ? <StudentSupportPanel teacher={teacher} /> : null}

      {tab === 'resources' ? <PublishedResourcesFeed teacher={teacher} /> : null}

      {tab === 'explore-teachers' ? <ExploreTeachersPanel teacher={teacher} /> : null}

      {tab === 'profile' ? (
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Profile & Settings</h2>
          <div className="mt-3 space-y-2 text-sm text-slate-700">
            <p>
              <span className="font-semibold">Name:</span> {teacher.fullName}
            </p>
            <p>
              <span className="font-semibold">School:</span> {teacher.school}
            </p>
            <p>
              <span className="font-semibold">Grades:</span> {teacher.gradeLevels.join(', ')}
            </p>
            <p>
              <span className="font-semibold">Subjects:</span> {teacher.subjects.join(', ')}
            </p>
            <p>
              <span className="font-semibold">Support windows:</span> {teacher.availability.join(', ')}
            </p>
            <p>
              <span className="font-semibold">Support types needed:</span> {teacher.supportTypesNeeded?.join(', ') || 'Not set'}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => router.push('/onboarding')}>
              Edit onboarding
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemoData();
                pushToast('Demo data reset');
                router.push('/');
              }}
            >
              Reset demo data
            </Button>
          </div>
        </Card>
      ) : null}

      <StartCallModal
        open={callOpen}
        teacher={teacher}
        participantNames={team.members.map((member) => member.teacher.fullName)}
        onClose={() => setCallOpen(false)}
      />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="mx-auto min-h-screen w-full max-w-6xl p-4 py-6 md:p-8">Loading...</main>}>
      <DashboardContent />
    </Suspense>
  );
}
