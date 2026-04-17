'use client';

import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { allSubjects, experienceBands, gradeBands, mentorshipTags } from '@/lib/catalog';
import { createMentorThread } from '@/lib/mockApi/chat';
import { MentorMatch, scoreMentorMatch } from '@/lib/mockApi/matchTeachers';
import { getMentorPool, saveFlashToast } from '@/lib/mockApi/storage';
import { TeacherProfile } from '@/lib/types';

type Props = {
  teacher: TeacherProfile;
};

export function ExploreTeachersPanel({ teacher }: Props) {
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [savedMentors, setSavedMentors] = useState<string[]>([]);
  const [selected, setSelected] = useState<MentorMatch | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 600);
    return () => window.clearTimeout(timer);
  }, []);

  const rankedMentors = useMemo(
    () => getMentorPool().map((mentor) => scoreMentorMatch(teacher, mentor)).sort((a, b) => b.score - a.score),
    [teacher]
  );
  const mentorshipTopicOptions = useMemo(
    () => Array.from(new Set([...mentorshipTags, ...teacher.teachingNeeds])),
    [teacher.teachingNeeds]
  );

  const filtered = useMemo(() => {
    return rankedMentors.filter((match) => {
      const candidate = match.mentor;
      const searchable = [
        candidate.name,
        candidate.school,
        candidate.city,
        candidate.subjects.join(' '),
        candidate.mentorshipTopics.join(' '),
        candidate.bio
      ]
        .join(' ')
        .toLowerCase();

      const queryHit = searchable.includes(query.toLowerCase());
      const experienceHit = !experienceFilter || candidate.experienceBand === experienceFilter;
      const gradeHit = !gradeFilter || candidate.gradeBands.includes(gradeFilter as (typeof candidate.gradeBands)[number]);
      const subjectHit = !subjectFilter || candidate.subjects.includes(subjectFilter as (typeof candidate.subjects)[number]);
      const topicHit =
        !topicFilter ||
        candidate.mentorshipTags.includes(topicFilter) ||
        candidate.mentorshipTopics.includes(topicFilter) ||
        candidate.supportFocus.includes(topicFilter as never);

      return queryHit && experienceHit && gradeHit && subjectHit && topicHit;
    });
  }, [rankedMentors, query, experienceFilter, gradeFilter, subjectFilter, topicFilter]);

  const clearFilters = () => {
    setExperienceFilter('');
    setGradeFilter('');
    setSubjectFilter('');
    setTopicFilter('');
  };

  const openMentorThread = (message: string) => {
    if (!selected) return;
    createMentorThread(selected.mentor.name, [teacher.id, selected.mentor.id]);
    saveFlashToast(message);
    pushToast(message);
  };

  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Find a Mentor</h2>
      <p className="mt-1 text-sm text-slate-600">AI-style mentor fit ranking based on subject overlap, grade context, mentoring topics, experience, and reliability.</p>

      <div className="mt-4 space-y-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search mentor name, school, city, subject, topic, or bio"
        />

        <div className="grid gap-2 md:grid-cols-4">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Years of Experience
            <select
              value={experienceFilter}
              onChange={(event) => setExperienceFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
            >
              <option value="">Select experience level</option>
              {experienceBands.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Grade Band
            <select
              value={gradeFilter}
              onChange={(event) => setGradeFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
            >
              <option value="">Select grade band</option>
              {gradeBands.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Subject
            <select
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
            >
              <option value="">Select subject</option>
              {allSubjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Mentorship Topic
            <select
              value={topicFilter}
              onChange={(event) => setTopicFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
            >
              <option value="">Select mentorship topic</option>
              {mentorshipTopicOptions.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <Button variant="secondary" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {loading ? Array.from({ length: 6 }).map((_, idx) => <Skeleton key={idx} className="h-56 w-full" />) : null}

        {!loading
          ? filtered.map((match) => {
              const candidate = match.mentor;
              const saved = savedMentors.includes(candidate.id);
              return (
                <button
                  key={candidate.id}
                  type="button"
                  onClick={() => setSelected(match)}
                  className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-500"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{candidate.name}</p>
                      <p className="text-xs text-slate-500">
                        {candidate.school} - {candidate.city} - {candidate.yearsExperience} years
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge>{match.score}% match</Badge>
                      {saved ? <p className="mt-1 text-xs text-teal-700">Saved mentor</p> : null}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{match.explanation}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {candidate.mentorshipTopics.slice(0, 3).map((tag) => (
                      <Badge key={tag} className="bg-slate-100 text-slate-700">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </button>
              );
            })
          : null}

        {!loading && !filtered.length ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-5 text-sm text-slate-600">
            No mentors match these filters yet.
          </p>
        ) : null}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.mentor.name || 'Mentor Profile'}
        description={selected ? `${selected.mentor.school} - ${selected.explanation}` : ''}
      >
        {selected ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">{selected.mentor.bio}</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Mentorship strengths</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selected.mentor.expertise.map((item) => (
                    <Badge key={item} className="bg-teal-50 text-teal-700">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Availability for mentorship</p>
                <p className="text-sm text-slate-700">{selected.mentor.availability.join(', ')}</p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Teaching style</p>
                <p className="text-sm text-slate-700">{selected.mentor.teachingStyle.join(', ')}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Reliability</p>
                <p className="text-sm text-slate-700">
                  {selected.mentor.reliabilityScore}% reliability across {selected.mentor.completedMentorships} prior sessions
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => openMentorThread('Direct message thread opened')}>Message</Button>
              <Button variant="secondary" onClick={() => openMentorThread('Mentorship call request sent')}>
                Request mentorship call
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  setSavedMentors((current) =>
                    current.includes(selected.mentor.id)
                      ? current.filter((id) => id !== selected.mentor.id)
                      : [selected.mentor.id, ...current]
                  )
                }
              >
                {savedMentors.includes(selected.mentor.id) ? 'Saved' : 'Save mentor'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </Card>
  );
}
