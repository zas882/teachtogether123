'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { ChatThread, TeacherProfile } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';
import { sendMessage, simulateReply } from '@/lib/mockApi/chat';
import { getCallRooms, getChatThreads } from '@/lib/mockApi/storage';

const prompts = [
  'Can someone cover a small-group intervention block this week?',
  'Looking for a family-facing update template before Friday.',
  'Need a calm transition reset for after lunch.'
];

const channels: Array<NonNullable<ChatThread['channel']>> = ['General', 'Resource Requests', 'Classroom Challenges'];

type TeamChatProps = {
  teacher: TeacherProfile;
  onStartCall: () => void;
};

export function TeamChat({ teacher, onStartCall }: TeamChatProps) {
  const { pushToast } = useToast();
  const [text, setText] = useState('');
  const [channel, setChannel] = useState<NonNullable<ChatThread['channel']>>('General');
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const teamThreads = useMemo(
    () =>
      getChatThreads()
        .filter((thread) => thread.type === 'team')
        .sort((a, b) => channels.indexOf(a.channel ?? 'General') - channels.indexOf(b.channel ?? 'General')),
    [refreshKey]
  );

  const activeThread = teamThreads.find((thread) => (thread.channel ?? 'General') === channel);
  const filteredMessages = (activeThread?.messages ?? []).filter((message) =>
    `${message.senderName} ${message.text}`.toLowerCase().includes(search.toLowerCase())
  );
  const recentCalls = getCallRooms().slice(0, 3);

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !activeThread) return;

    sendMessage(activeThread.id, teacher.id, teacher.fullName, trimmed);
    setText('');
    setRefreshKey((value) => value + 1);

    window.setTimeout(() => {
      const responder = activeThread.messages.find((message) => message.senderId !== teacher.id)?.senderName ?? 'Team Member';
      simulateReply(activeThread.id, responder);
      setRefreshKey((value) => value + 1);
    }, 900);

    pushToast('Message sent');
  };

  return (
    <div className="flex min-h-[78vh] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <aside className="flex w-full max-w-[280px] flex-col border-r border-slate-200 bg-slate-950 text-slate-100">
        <div className="border-b border-slate-800 px-4 py-4">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">Team Workspace</p>
          <h2 className="mt-1 text-xl font-semibold">Team Longhorn</h2>
          <p className="mt-1 text-sm text-slate-400">Daily collaboration, resource handoffs, and support planning.</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Channels</p>
          <div className="mt-3 space-y-1">
            {channels.map((item) => {
              const thread = teamThreads.find((entry) => (entry.channel ?? 'General') === item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setChannel(item)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                    channel === item ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <span>#{item}</span>
                  <span className="text-xs text-slate-500">{thread?.messages.length ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <p className="px-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Recent Calls</p>
            <div className="mt-3 space-y-2">
              {recentCalls.length ? (
                recentCalls.map((call) => (
                  <div key={call.id} className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-3">
                    <p className="text-sm font-medium text-white">{call.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(call.createdAt)}</p>
                  </div>
                ))
              ) : (
                <p className="px-2 text-sm text-slate-500">No recent calls yet.</p>
              )}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-slate-50">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-lg font-semibold text-slate-900">#{channel}</p>
              <Badge>{teamThreads.reduce((count, thread) => count + thread.messages.length, 0)} messages</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500">Searchable team conversation with realistic seeded activity.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this channel"
              className="w-[220px] bg-white"
            />
            <Button variant="secondary" onClick={onStartCall}>
              Start Video Call
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="mx-auto flex max-w-4xl flex-col gap-4">
            {filteredMessages.map((message) => (
              <div key={message.id} className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-100 text-sm font-semibold text-teal-800">
                  {message.senderName
                    .split(' ')
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{message.senderName}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(message.timestamp)}</p>
                  </div>
                  <div
                    className={`mt-1 inline-block max-w-[90%] rounded-2xl px-4 py-3 text-sm ${
                      message.senderId === teacher.id ? 'bg-teal-600 text-white' : 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              </div>
            ))}
            {!filteredMessages.length ? <p className="text-sm text-slate-500">No messages match this search.</p> : null}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-white px-5 py-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setText(prompt)}
                className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-end gap-3">
            <Input
              aria-label="Type message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Message #${channel}`}
              className="h-12 bg-slate-50"
            />
            <Button type="submit" className="h-12 px-5">
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
