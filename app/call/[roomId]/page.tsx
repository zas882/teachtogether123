'use client';

import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { getCallRooms } from '@/lib/mockApi/storage';
import { formatDateTime } from '@/lib/utils';

export default function CallRoomPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const params = useParams<{ roomId: string }>();
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  const room = useMemo(() => getCallRooms().find((item) => item.id === params.roomId), [params.roomId]);

  if (!room) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl p-4 py-8 md:p-8">
        <Card>
          <h1 className="text-xl font-bold text-slate-900">Call room not found</h1>
          <Button className="mt-4" onClick={() => router.push('/dashboard?tab=team')}>
            Back to Team Dashboard
          </Button>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl p-4 py-8 md:p-8">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{room.title}</h1>
            <p className="text-sm text-slate-600">Created {formatDateTime(room.createdAt)} by {room.createdBy}</p>
            {room.agenda ? <p className="mt-2 text-sm text-slate-700">Agenda: {room.agenda}</p> : null}
          </div>
          <Badge className="bg-amber-100 text-amber-800">Team Call Room</Badge>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
            <div className="grid h-64 place-items-center rounded-lg border border-slate-700 bg-slate-800 text-center">
              <p className="text-sm">Video feed placeholder</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setMuted((state) => !state)}>
                {muted ? 'Unmute' : 'Mute'}
              </Button>
              <Button variant="secondary" onClick={() => setCameraOff((state) => !state)}>
                {cameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await navigator.clipboard.writeText(window.location.href);
                  pushToast('Call link copied');
                }}
              >
                Copy Link
              </Button>
              <Button variant="danger" onClick={() => router.push('/dashboard?tab=team')}>
                End Call
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Participants</p>
            <div className="mt-2 space-y-2">
              {room.participants.map((participant) => (
                <div key={participant} className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">
                  {participant}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </main>
  );
}
