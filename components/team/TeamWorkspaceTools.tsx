'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { googleCalendarUrl, googleDocsUrl, googleDriveFolderUrl, googleDriveUrl } from '@/lib/catalog';
import { getCallRooms, getTeam } from '@/lib/mockApi/storage';
import { formatDateTime } from '@/lib/utils';

export function TeamWorkspaceTools() {
  const team = getTeam();
  const recentCalls = getCallRooms().slice(0, 4);

  const integrations = [
    {
      id: 'docs',
      name: 'Google Docs',
      action: 'Open shared lesson plan in Docs',
      description: 'Live planning notes, weekly intervention agenda, and team-owned lesson revisions.',
      href: googleDocsUrl
    },
    {
      id: 'drive',
      name: 'Google Drive',
      action: 'Open Team Drive',
      description: 'Unit folders, printable resources, student supports, and family-facing materials.',
      href: googleDriveFolderUrl
    },
    {
      id: 'calendar',
      name: 'Google Calendar',
      action: 'Schedule weekly check-in',
      description: 'Shared support blocks, mentor meetings, and coverage planning for the coming week.',
      href: googleCalendarUrl
    }
  ];

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Operations Hub</h3>
        <p className="text-sm text-slate-600">Connected tools and recent coordination history for your teaching team.</p>
      </div>

      <div className="space-y-3">
        {integrations.map((integration) => (
          <div key={integration.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{integration.name}</p>
                <p className="mt-1 text-sm text-slate-600">{integration.description}</p>
              </div>
              <Badge className="bg-slate-100 text-slate-700">Connected</Badge>
            </div>
            <a href={integration.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex">
              <Button variant="secondary">{integration.action}</Button>
            </a>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-semibold text-slate-900">Team Snapshot</p>
            <p className="text-sm text-slate-600">{team.members.length} matched teachers in active collaboration.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard?tab=resources">
              <Button variant="secondary">Browse resources</Button>
            </Link>
            <a href={googleDriveUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary">View in Google Drive</Button>
            </a>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {recentCalls.length ? (
            recentCalls.map((call) => (
              <div key={call.id} className="rounded-lg bg-slate-50 p-3">
                <p className="font-medium text-slate-900">{call.title}</p>
                <p className="text-xs text-slate-500">{formatDateTime(call.createdAt)}</p>
                <p className="mt-1 text-sm text-slate-700">{call.participants.slice(0, 3).join(', ')}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Start a video call to populate recent coordination history.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
