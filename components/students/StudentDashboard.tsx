'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { availabilityOptions } from '@/components/onboarding/constants';
import { createStudentThread, sendMessage } from '@/lib/mockApi/chat';
import { allSubjects, gradeBands, studentSupportTypes, supportTypes } from '@/lib/catalog';
import { rankTeacherRequests } from '@/lib/mockApi/matchTeacherRequests';
import {
  getChatThreads,
  getMatchThreads,
  getSupportRequests,
  getTeacherPool,
  getTeacherProfile,
  getTeacherRequests,
  getStudentProfile,
  saveCurrentRole,
  saveMatchThreads,
  saveStudentProfile,
  saveSupportRequests,
  saveTeacherRequests
} from '@/lib/mockApi/storage';
import { ChatThread, MatchThread, StudentUserProfile, SupportRequest, TeacherProfile, TeacherRequest } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

const tabs = [
  { id: 'requests', label: 'Requests' },
  { id: 'matches', label: 'Matches' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'profile', label: 'Profile' }
] as const;

export function StudentDashboard() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('requests');
  const [student, setStudent] = useState<StudentUserProfile>(() => getStudentProfile());
  const [savedRequestIds, setSavedRequestIds] = useState<string[]>(() => getStudentProfile().savedRequestIds ?? []);
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [supportFilter, setSupportFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [chatTarget, setChatTarget] = useState<MatchThread | null>(null);
  const [messageText, setMessageText] = useState('');
  const [scheduleView, setScheduleView] = useState<'agenda' | 'weekly'>('agenda');

  const teacherProfiles = [getTeacherProfile(), ...getTeacherPool()];
  const teacherRequests = getTeacherRequests();
  const matches = getMatchThreads().filter((match) => match.studentId === student.id);
  const supportRequests = getSupportRequests().filter((request) => request.studentId === student.id);

  const rankedRequests = useMemo(() => rankTeacherRequests(student, teacherRequests), [student, teacherRequests]);
  const supportTypeOptions = useMemo(() => Array.from(new Set([...studentSupportTypes, ...supportTypes])), []);

  const filteredRequests = rankedRequests.filter(({ request }) => {
    const haystack = `${request.teacherName} ${request.school} ${request.city} ${request.subjects.join(' ')} ${request.notes}`.toLowerCase();
    const queryHit = haystack.includes(query.toLowerCase());
    const subjectHit = !subjectFilter || request.subjects.includes(subjectFilter as TeacherRequest['subjects'][number]);
    const gradeHit = !gradeFilter || request.gradeBands.includes(gradeFilter as TeacherRequest['gradeBands'][number]);
    const supportHit = !supportFilter || request.supportType.includes(supportFilter as TeacherRequest['supportType'][number]);
    const availabilityHit = !availabilityFilter || request.availability.includes(availabilityFilter as TeacherRequest['availability'][number]);
    const cityHit = !cityFilter || request.city === cityFilter;
    return queryHit && subjectHit && gradeHit && supportHit && availabilityHit && cityHit;
  });

  const chatThreads = getChatThreads().filter((thread) => thread.type === 'student');
  const chatThread = chatTarget ? chatThreads.find((thread) => thread.id === chatTarget.chatThreadId) : undefined;

  const toggleSavedRequest = (requestId: string) => {
    const nextSaved = savedRequestIds.includes(requestId)
      ? savedRequestIds.filter((id) => id !== requestId)
      : [requestId, ...savedRequestIds];
    setSavedRequestIds(nextSaved);
    const nextStudent = { ...student, savedRequestIds: nextSaved };
    setStudent(nextStudent);
    saveStudentProfile(nextStudent);

    const nextRequests = getTeacherRequests().map((request) =>
      request.id === requestId
        ? {
            ...request,
            savedByStudentIds: nextSaved.includes(requestId)
              ? [...new Set([...(request.savedByStudentIds ?? []), student.id])]
              : (request.savedByStudentIds ?? []).filter((id) => id !== student.id)
          }
        : request
    );
    saveTeacherRequests(nextRequests);
    pushToast(nextSaved.includes(requestId) ? 'Request saved' : 'Request removed');
  };

  const expressInterest = (request: TeacherRequest) => {
    const existing = matches.find((match) => match.teacherId === request.teacherId);
    if (existing) {
      pushToast('You already have a match with this teacher');
      return;
    }

    const thread = createStudentThread(request.teacherName, [request.teacherId, student.id]);
    const nextMatch: MatchThread = {
      id: `match-${Math.random().toString(36).slice(2, 9)}`,
      teacherId: request.teacherId,
      teacherName: request.teacherName,
      studentId: student.id,
      studentName: student.name,
      supportType: request.supportType[0],
      school: request.school,
      gradeBands: request.gradeBands,
      subjects: request.subjects,
      status: 'active',
      createdAt: new Date().toISOString(),
      chatThreadId: thread.id
    };
    saveMatchThreads([nextMatch, ...getMatchThreads()]);

    const nextRequests = getTeacherRequests().map((entry) =>
      entry.id === request.id
        ? {
            ...entry,
            interestedStudentIds: [...new Set([...(entry.interestedStudentIds ?? []), student.id])]
          }
        : entry
    );
    saveTeacherRequests(nextRequests);
    pushToast(`Interest sent to ${request.teacherName}`);
    setTab('matches');
  };

  const sendChatMessage = (event: FormEvent) => {
    event.preventDefault();
    if (!chatThread || !messageText.trim()) return;
    sendMessage(chatThread.id, student.id, student.name, messageText.trim());
    setMessageText('');
    setChatTarget({ ...chatTarget! });
  };

  const setRequestStatus = (requestId: string, status: SupportRequest['status']) => {
    const next = getSupportRequests().map((request) => (request.id === requestId ? { ...request, status } : request));
    saveSupportRequests(next);
    pushToast(status === 'completed' ? 'Commitment marked completed' : 'Reschedule request sent');
  };

  const saveProfile = () => {
    saveStudentProfile(student);
    pushToast('Profile updated');
  };

  const teacherById = (teacherId: string): TeacherProfile | undefined => teacherProfiles.find((teacher) => teacher.id === teacherId);

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl p-4 py-6 md:p-8">
      <header className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Teach Together Student</p>
            <h1 className="text-2xl font-bold text-slate-900">{student.name}</h1>
            <p className="text-sm text-slate-600">
              {student.university} - {student.major}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => { saveCurrentRole('teacher'); router.push('/onboarding'); }}>
              Switch to Teacher
            </Button>
            <Badge className="bg-amber-100 text-amber-800">Student Demo</Badge>
          </div>
        </div>
      </header>

      <nav className="mb-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              tab === item.id ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white text-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === 'requests' ? (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Teacher Support Requests</h2>
              <p className="text-sm text-slate-600">Browse open teacher needs ranked by availability overlap, skill fit, and classroom context.</p>
            </div>
            <Badge>{filteredRequests.length} opportunities</Badge>
          </div>

          <div className="mt-4 grid gap-2 md:grid-cols-3 lg:grid-cols-6">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search requests" />
            <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">Select subject</option>
              {allSubjects.map((subject) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
            <select value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">Select grade band</option>
              {gradeBands.map((grade) => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
            <select value={supportFilter} onChange={(event) => setSupportFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">Select support type</option>
              {supportTypeOptions.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">Select day/time</option>
              {availabilityOptions.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
            <Input value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} placeholder="City / location" />
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {filteredRequests.map(({ request, score, explanation }) => (
              <div key={request.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{request.teacherName}</p>
                    <p className="text-xs text-slate-500">
                      {request.school} - {request.city}
                    </p>
                  </div>
                  <Badge>{score}% match</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-700">{explanation}</p>
                <p className="mt-2 text-sm text-slate-600">{request.notes}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {request.subjects.slice(0, 2).map((tag) => (
                    <Badge key={`${request.id}-${tag}`} className="bg-slate-100 text-slate-700">{tag}</Badge>
                  ))}
                  {request.gradeBands.map((tag) => (
                    <Badge key={`${request.id}-${tag}`} className="bg-teal-50 text-teal-700">{tag}</Badge>
                  ))}
                  {request.supportType.slice(0, 2).map((tag) => (
                    <Badge key={`${request.id}-${tag}`} className="bg-amber-50 text-amber-700">{tag}</Badge>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">Requested windows: {request.availability.slice(0, 2).join(', ')}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button onClick={() => expressInterest(request)}>Express interest</Button>
                  <Button variant="secondary" onClick={() => toggleSavedRequest(request.id)}>
                    {savedRequestIds.includes(request.id) ? 'Saved' : 'Save request'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {tab === 'matches' ? (
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Active Teacher Matches</h2>
          <div className="mt-4 space-y-3">
            {matches.map((match) => {
              const nextCommitment = supportRequests.find((request) => request.teacherId === match.teacherId && request.status !== 'completed');
              return (
                <div key={match.chatThreadId} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{match.teacherName}</p>
                      <p className="text-sm text-slate-600">
                        {match.school} - {(match.subjects ?? []).join(', ')} - {(match.gradeBands ?? []).join(', ')}
                      </p>
                    </div>
                    <Badge className="bg-amber-100 text-amber-800">{match.status ?? 'active'}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">Support focus: {match.supportType}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Next commitment: {nextCommitment ? formatDateTime(nextCommitment.datetime) : 'No commitment scheduled'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button onClick={() => setChatTarget(match)}>Open chat</Button>
                    <Button variant="secondary" onClick={() => setTab('schedule')}>Add/view commitment</Button>
                  </div>
                </div>
              );
            })}
            {!matches.length ? <p className="text-sm text-slate-600">No active matches yet. Express interest in a teacher request to start.</p> : null}
          </div>
        </Card>
      ) : null}

      {tab === 'schedule' ? (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Schedule</h2>
              <p className="text-sm text-slate-600">Track upcoming classroom support commitments across all matched teachers.</p>
            </div>
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
              <button type="button" onClick={() => setScheduleView('agenda')} className={`rounded-full px-3 py-2 text-sm ${scheduleView === 'agenda' ? 'bg-teal-700 text-white' : 'text-slate-600'}`}>Agenda</button>
              <button type="button" onClick={() => setScheduleView('weekly')} className={`rounded-full px-3 py-2 text-sm ${scheduleView === 'weekly' ? 'bg-teal-700 text-white' : 'text-slate-600'}`}>Weekly</button>
            </div>
          </div>

          {scheduleView === 'agenda' ? (
            <div className="mt-4 space-y-3">
              {supportRequests.map((request) => {
                const teacher = teacherById(request.teacherId);
                return (
                  <div key={request.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{teacher?.fullName ?? 'Teacher'}</p>
                        <p className="text-sm text-slate-600">{teacher?.school} - {request.type}</p>
                      </div>
                      <Badge>{request.status}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{formatDateTime(request.datetime)} - {request.duration} mins</p>
                    {request.notes ? <p className="mt-1 text-sm text-slate-500">{request.notes}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button variant="secondary" onClick={() => pushToast('Commitment added to your schedule view')}>
                        Add commitment
                      </Button>
                      <Button variant="secondary" onClick={() => setRequestStatus(request.id, 'pending')}>
                        Reschedule
                      </Button>
                      <Button onClick={() => setRequestStatus(request.id, 'completed')}>Mark completed</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 grid gap-3 md:grid-cols-5">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
                <div key={day} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">{day}</p>
                  <div className="mt-3 space-y-2">
                    {supportRequests
                      .filter((request) => new Date(request.datetime).toLocaleDateString('en-US', { weekday: 'long' }) === day)
                      .map((request) => {
                        const teacher = teacherById(request.teacherId);
                        return (
                          <div key={request.id} className="rounded-lg bg-slate-50 p-2 text-sm text-slate-700">
                            <p className="font-medium text-slate-900">{teacher?.fullName}</p>
                            <p>{request.type}</p>
                          </div>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}

      {tab === 'profile' ? (
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Student Profile</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Name
              <Input value={student.name} onChange={(event) => setStudent((prev) => ({ ...prev, name: event.target.value }))} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              University
              <Input value={student.university} onChange={(event) => setStudent((prev) => ({ ...prev, university: event.target.value }))} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Major
              <Input value={student.major} onChange={(event) => setStudent((prev) => ({ ...prev, major: event.target.value }))} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              City
              <Input value={student.city ?? ''} onChange={(event) => setStudent((prev) => ({ ...prev, city: event.target.value }))} />
            </label>
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Bio
            <Input value={student.bio} onChange={(event) => setStudent((prev) => ({ ...prev, bio: event.target.value }))} />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Skills
            <Input
              value={student.skills.join(', ')}
              onChange={(event) => setStudent((prev) => ({ ...prev, skills: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) }))}
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Preferred grade bands
            <Input
              value={student.gradeBandPreferences.join(', ')}
              onChange={(event) =>
                setStudent((prev) => ({
                  ...prev,
                  gradeBandPreferences: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) as StudentUserProfile['gradeBandPreferences']
                }))
              }
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Preferred subjects
            <Input
              value={student.subjectStrengths.join(', ')}
              onChange={(event) =>
                setStudent((prev) => ({
                  ...prev,
                  subjectStrengths: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) as StudentUserProfile['subjectStrengths']
                }))
              }
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Support types
            <Input
              value={student.supportTypes.join(', ')}
              onChange={(event) => setStudent((prev) => ({ ...prev, supportTypes: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) as StudentUserProfile['supportTypes'] }))}
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Availability
            <Input
              value={student.availability.join(', ')}
              onChange={(event) => setStudent((prev) => ({ ...prev, availability: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) as StudentUserProfile['availability'] }))}
            />
          </label>

          <div className="mt-5 flex gap-2">
            <Button onClick={saveProfile}>Save profile</Button>
            <Button variant="secondary" onClick={() => router.push('/student/onboarding')}>Edit onboarding flow</Button>
          </div>
        </Card>
      ) : null}

      <Modal
        open={Boolean(chatTarget)}
        onClose={() => setChatTarget(null)}
        title={chatTarget?.teacherName || 'Match Chat'}
        description={chatTarget ? `${chatTarget.school} - ${chatTarget.supportType}` : ''}
      >
        {chatThread ? (
          <div className="space-y-3">
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {chatThread.messages.map((message) => (
                <div key={message.id} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  <p className="font-medium text-slate-900">{message.senderName}</p>
                  <p>{message.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={sendChatMessage} className="flex gap-2">
              <Input value={messageText} onChange={(event) => setMessageText(event.target.value)} placeholder="Write a message..." />
              <Button type="submit">Send</Button>
            </form>
          </div>
        ) : null}
      </Modal>
    </main>
  );
}
