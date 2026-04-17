'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { createStudentThread, sendMessage } from '@/lib/mockApi/chat';
import { matchStudents } from '@/lib/mockApi/matchStudents';
import { createSupportRequest } from '@/lib/mockApi/schedule';
import {
  getChatThreads,
  getMatchThreads,
  getStudentPool,
  getSupportRequests,
  saveMatchThreads,
  saveFlashToast
} from '@/lib/mockApi/storage';
import { availabilityDays, availabilityWindows, supportTypes } from '@/lib/catalog';
import { ChatThread, MatchThread, StudentMatch, StudentProfile, SupportRequest, SupportType, TeacherProfile } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

type Props = {
  teacher: TeacherProfile;
};

function toggle<T>(arr: T[], value: T) {
  return arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value];
}

export function StudentSupportPanel({ teacher }: Props) {
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedSupportType, setSelectedSupportType] = useState<SupportType | ''>(teacher.supportTypesNeeded?.[0] ?? '');
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>(teacher.availability);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [selected, setSelected] = useState<StudentMatch | null>(null);
  const [confirmMatchOpen, setConfirmMatchOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [matchThreads, setMatchThreads] = useState<MatchThread[]>(() => getMatchThreads().filter((match) => match.teacherId === teacher.id));
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>(() =>
    getSupportRequests().filter((request) => request.teacherId === teacher.id)
  );
  const [messageText, setMessageText] = useState('');
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    time: '',
    duration: 60,
    type: 'small-group help' as 'small-group help' | '1:1 tutoring' | 'classroom coverage' | 'prep help',
    notes: ''
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 800);
    return () => window.clearTimeout(timer);
  }, []);

  const activeTeacherProfile = useMemo(
    () => ({
      ...teacher,
      availability: selectedAvailability.length ? (selectedAvailability as TeacherProfile['availability']) : teacher.availability,
      supportTypesNeeded: selectedSupportType ? [selectedSupportType] : teacher.supportTypesNeeded
    }),
    [teacher, selectedAvailability, selectedSupportType]
  );

  const studentMatches = useMemo(() => {
    return matchStudents(activeTeacherProfile, getStudentPool()).filter((entry) => {
      const text = `${entry.student.name} ${entry.student.university} ${entry.student.skills.join(' ')} ${entry.student.bio}`.toLowerCase();
      const queryHit = text.includes(query.toLowerCase());
      const supportHit = !selectedSupportType || entry.student.supportTypes.includes(selectedSupportType as StudentProfile['supportTypes'][number]);
      const subjectHit = !subjectFilter || entry.student.subjectStrengths.includes(subjectFilter as StudentProfile['subjectStrengths'][number]);
      const nearbyHit = nearbyOnly ? entry.student.tags.includes('nearby') : true;
      return queryHit && supportHit && subjectHit && nearbyHit;
    });
  }, [activeTeacherProfile, query, selectedSupportType, subjectFilter, nearbyOnly]);

  const threadsByStudent = useMemo(() => {
    const map = new Map<string, ChatThread>();
    const threads = getChatThreads().filter((thread) => thread.type === 'student');
    matchThreads.forEach((item) => {
      const thread = threads.find((t) => t.id === item.chatThreadId);
      if (thread) map.set(item.studentId, thread);
    });
    return map;
  }, [matchThreads]);

  const selectedThread = selected ? threadsByStudent.get(selected.student.id) : undefined;

  const doMatch = () => {
    if (!selected) return;
    const existing = matchThreads.find((item) => item.studentId === selected.student.id && item.teacherId === teacher.id);
    if (existing) {
      setConfirmMatchOpen(false);
      pushToast('Already matched with this student');
      return;
    }

    const thread = createStudentThread(selected.student.name, [teacher.id, selected.student.id]);
    const next = [
      {
        id: `match-${Math.random().toString(36).slice(2, 9)}`,
        teacherId: teacher.id,
        teacherName: teacher.fullName,
        studentId: selected.student.id,
        studentName: selected.student.name,
        supportType: selectedSupportType || teacher.supportTypesNeeded?.[0] || selected.student.supportTypes[0],
        school: teacher.school,
        gradeBands: teacher.gradeLevels,
        subjects: teacher.subjects,
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        chatThreadId: thread.id
      },
      ...getMatchThreads()
    ];
    setMatchThreads(next.filter((match) => match.teacherId === teacher.id));
    saveMatchThreads(next);
    setConfirmMatchOpen(false);
    pushToast(`Match request sent to ${selected.student.name}`);
  };

  const sendStudentMessage = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedThread || !messageText.trim()) return;
    sendMessage(selectedThread.id, teacher.id, teacher.fullName, messageText.trim());
    setMessageText('');
    setMatchThreads((current) => [...current]);
  };

  const submitSchedule = () => {
    if (!selected || !scheduleForm.date || !scheduleForm.time) return;
    const datetime = new Date(`${scheduleForm.date}T${scheduleForm.time}`).toISOString();
    const req = createSupportRequest({
      teacherId: teacher.id,
      studentId: selected.student.id,
      datetime,
      duration: scheduleForm.duration,
      type: scheduleForm.type,
      notes: scheduleForm.notes
    });
    setSupportRequests((prev) => [req, ...prev].filter((request) => request.teacherId === teacher.id));
    setScheduleOpen(false);
    pushToast('Support block requested');
    saveFlashToast('Support request created');
  };

  const matchedProfiles = matchThreads
    .map((thread) => getStudentPool().find((student) => student.id === thread.studentId))
    .filter(Boolean) as StudentProfile[];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Support Match Setup</h3>
            <p className="text-sm text-slate-600">Match college students by shared availability, support type, subject relevance, and classroom fit.</p>
          </div>
          <Badge className="bg-amber-100 text-amber-800">{studentMatches.length} ranked candidates</Badge>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-3">
            <Input placeholder="Search name, university, skills" value={query} onChange={(e) => setQuery(e.target.value)} />

            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Support Type Needed
              <select
                value={selectedSupportType}
                onChange={(event) => setSelectedSupportType(event.target.value as SupportType | '')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
              >
                <option value="">Select support type</option>
                {supportTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Subject Priority
              <select
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
              >
                <option value="">Select subject</option>
                {teacher.subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setNearbyOnly((prev) => !prev)}
              className={`rounded-lg border px-3 py-2 text-sm ${
                nearbyOnly ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              {nearbyOnly ? 'Showing nearby first' : 'Prefer nearby students'}
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preferred Support Windows</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {availabilityDays.map((day) =>
                availabilityWindows.map((window) => {
                  const slot = `${day} ${window}`;
                  const active = selectedAvailability.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedAvailability((current) => toggle(current, slot))}
                      className={`rounded-lg border px-3 py-2 text-sm ${
                        active ? 'border-teal-600 bg-teal-100 text-teal-900' : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-900">Your Matches</h3>
              <Badge className="bg-amber-100 text-amber-800">{matchedProfiles.length} active</Badge>
            </div>
            {!matchedProfiles.length ? (
              <p className="mt-3 text-sm text-slate-600">No student matches yet. Open a candidate and click Match to start.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {matchedProfiles.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    className="w-full rounded-lg border border-slate-200 p-3 text-left hover:border-teal-400"
                    onClick={() => {
                      const found = studentMatches.find((entry) => entry.student.id === student.id);
                      if (found) setSelected(found);
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-slate-900">{student.name}</p>
                      <Badge>{student.supportTypes[0]}</Badge>
                    </div>
                    <p className="text-xs text-slate-500">{student.university}</p>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-slate-900">Upcoming Support</h3>
            {!supportRequests.length ? (
              <p className="mt-3 text-sm text-slate-600">No scheduled support yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {supportRequests.map((request) => {
                  const student = getStudentPool().find((entry) => entry.id === request.studentId);
                  return (
                    <div key={request.id} className="rounded-lg border border-slate-200 p-3">
                      <p className="font-medium text-slate-900">
                        {student?.name ?? 'Student'} - {request.type}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(request.datetime)} - {request.duration} mins - {request.status}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Ranked College Support</h3>
              <p className="text-sm text-slate-600">Scores prioritize overlapping availability and direct classroom support fit.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {loading ? Array.from({ length: 6 }).map((_, idx) => <Skeleton key={idx} className="h-56 w-full" />) : null}

            {!loading
              ? studentMatches.map((entry) => (
                  <button
                    key={entry.student.id}
                    type="button"
                    onClick={() => setSelected(entry)}
                    className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-500"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{entry.student.name}</p>
                        <p className="text-xs text-slate-500">
                          {entry.student.university} - {entry.student.major} - {entry.student.city}
                        </p>
                      </div>
                      <Badge>{entry.score}% match</Badge>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{entry.explanation}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Shared windows: {entry.overlappingAvailability.slice(0, 2).join(', ') || 'None listed'}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {entry.student.supportTypes.map((tag, index) => (
                        <Badge key={`${entry.student.id}-${tag}-${index}`} className="bg-slate-100 text-slate-700">
                          {tag}
                        </Badge>
                      ))}
                      {entry.student.subjectStrengths.slice(0, 2).map((tag) => (
                        <Badge key={tag} className="bg-teal-50 text-teal-700">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </button>
                ))
              : null}
          </div>

          {!loading && !studentMatches.length ? (
            <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-5 text-sm text-slate-600">
              No students match these filters yet. Adjust your support windows or support type.
            </p>
          ) : null}
        </Card>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.student.name || 'Student Profile'}
        description={selected ? `${selected.student.university} - ${selected.score}% match` : ''}
      >
        {selected ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">{selected.student.bio}</p>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Why this matches</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {selected.reasons.map((reason) => (
                  <Badge key={reason} className="bg-teal-50 text-teal-700">
                    {reason}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Availability</p>
              <p className="text-sm text-slate-700">{selected.student.availability.join(', ')}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Support strengths</p>
              <p className="text-sm text-slate-700">{selected.student.supportTypes.join(', ')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setConfirmMatchOpen(true)}>Match Student</Button>
              <Button variant="secondary" onClick={() => setScheduleOpen(true)}>
                Schedule Support
              </Button>
            </div>

            {selectedThread ? (
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Direct thread</p>
                <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
                  {selectedThread.messages.map((message) => (
                    <div key={message.id} className="rounded-lg bg-slate-50 p-2 text-sm text-slate-700">
                      <p className="font-medium text-slate-900">{message.senderName}</p>
                      <p>{message.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendStudentMessage} className="mt-3 flex gap-2">
                  <Input value={messageText} onChange={(event) => setMessageText(event.target.value)} placeholder="Message this student" />
                  <Button type="submit">Send</Button>
                </form>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={confirmMatchOpen}
        onClose={() => setConfirmMatchOpen(false)}
        onConfirm={doMatch}
        title="Send match request?"
        description={selected ? `Start a support thread with ${selected.student.name}.` : ''}
        confirmLabel="Send request"
      >
        <p className="text-sm text-slate-700">
          This will open a direct support thread and save the match to your classroom support roster.
        </p>
      </Modal>

      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        onConfirm={submitSchedule}
        title="Schedule classroom support"
        description={selected ? `Plan a support block with ${selected.student.name}.` : ''}
        confirmLabel="Send request"
      >
        <div className="space-y-3">
          <div className="grid gap-2 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Date
              <Input type="date" value={scheduleForm.date} onChange={(event) => setScheduleForm((prev) => ({ ...prev, date: event.target.value }))} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Time
              <Input type="time" value={scheduleForm.time} onChange={(event) => setScheduleForm((prev) => ({ ...prev, time: event.target.value }))} />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Support Format
            <select
              value={scheduleForm.type}
              onChange={(event) =>
                setScheduleForm((prev) => ({
                  ...prev,
                  type: event.target.value as typeof prev.type
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="small-group help">Small-group help</option>
              <option value="1:1 tutoring">1:1 tutoring</option>
              <option value="classroom coverage">Classroom coverage</option>
              <option value="prep help">Prep help</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Notes
            <Input value={scheduleForm.notes} onChange={(event) => setScheduleForm((prev) => ({ ...prev, notes: event.target.value }))} placeholder="Add goals, students, or prep tasks" />
          </label>
        </div>
      </Modal>
    </div>
  );
}
