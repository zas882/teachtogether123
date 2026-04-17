'use client';

import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { allSubjects, gradeBands, resourceTypes } from '@/lib/catalog';
import { rankResourceMatches } from '@/lib/mockApi/matchResources';
import { addResourceToTeamDrive, getPublishedResources } from '@/lib/mockApi/storage';
import { PublishedResource, TeacherProfile } from '@/lib/types';

type Props = {
  teacher: TeacherProfile;
};

function buildPersonalizedBody(resource: PublishedResource, teacher: TeacherProfile) {
  const grade = teacher.gradeLevels.join(', ');
  const subject = teacher.subjects[0] ?? resource.subjectTags[0];
  const needs = teacher.teachingNeeds.slice(0, 2).join(' and ');
  const style = teacher.teachingStyle[0] ?? 'direct instruction';

  return {
    reason: `Recommended for your classroom because it lines up with ${grade}, ${subject}, and your current focus on ${needs}.`,
    modifications: [
      `Tighten directions into 2-3 visible steps so the resource works smoothly for ${teacher.gradeLevels[0]} learners.`,
      `Build one scaffold tied to ${teacher.teachingNeeds[0]} and one extension tied to ${teacher.teachingStyle[0]}.`,
      `Use smaller groupings and a faster check-in cadence if you need more support with ${teacher.teachingNeeds[1] ?? teacher.teachingNeeds[0]}.`
    ],
    useCase: `Best used during a ${style} block, intervention rotation, or a short reteach cycle when you need a resource that can be adapted quickly.`,
    tips: [
      'Preview the first directions aloud and post a visual example before students start.',
      'Assign a brief check-for-understanding at the midpoint so you can adjust pacing.',
      'If a support partner is present, hand them one clear role before the lesson begins.'
    ]
  };
}

export function PublishedResourcesFeed({ teacher }: Props) {
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [resources] = useState(() => getPublishedResources());
  const [query, setQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedResource, setSelectedResource] = useState<PublishedResource | null>(null);
  const [personalizedResource, setPersonalizedResource] = useState<PublishedResource | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

  const ranked = useMemo(() => rankResourceMatches(teacher, resources), [teacher, resources]);

  const filtered = useMemo(() => {
    return ranked.filter(({ resource }) => {
      const haystack = `${resource.title} ${resource.authorName} ${resource.schoolOrDistrict} ${resource.description} ${resource.preview} ${resource.body ?? ''}`.toLowerCase();
      const queryHit = haystack.includes(query.toLowerCase());
      const gradeHit = !gradeFilter || resource.gradeBands.includes(gradeFilter as (typeof resource.gradeBands)[number]);
      const subjectHit = !subjectFilter || resource.subjectTags.includes(subjectFilter as (typeof resource.subjectTags)[number]);
      const typeHit = !typeFilter || resource.resourceType === typeFilter;
      return queryHit && gradeHit && subjectHit && typeHit;
    });
  }, [ranked, query, gradeFilter, subjectFilter, typeFilter]);

  const clearFilters = () => {
    setGradeFilter('');
    setSubjectFilter('');
    setTypeFilter('');
  };

  const personalized = personalizedResource ? buildPersonalizedBody(personalizedResource, teacher) : null;
  const selectedResourceLinkLabel = selectedResource
    ? selectedResource.url.includes('docs.google.com')
      ? 'Open in Google Docs'
      : 'View in Google Drive'
    : 'Open Resource';

  return (
    <>
      <Card>
        <h2 className="text-lg font-semibold text-slate-900">All Resources</h2>
        <p className="mt-1 text-sm text-slate-600">Personalized ranking based on your grade band, subject, teaching needs, and classroom priorities.</p>

        <div className="mt-4 grid gap-2 md:grid-cols-4">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by keyword" />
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
            Resource Type
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
            >
              <option value="">Select resource type</option>
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-2">
          <Button variant="secondary" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>

        <div className="mt-4 max-h-[65vh] space-y-3 overflow-y-auto pr-1">
          {loading ? Array.from({ length: 6 }).map((_, idx) => <Skeleton key={idx} className="h-60 w-full" />) : null}

          {!loading
            ? filtered.map(({ resource, score, explanation }) => (
                <div key={resource.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <button type="button" className="text-left" onClick={() => setSelectedResource(resource)}>
                        <p className="font-semibold text-slate-900 hover:text-teal-700">{resource.title}</p>
                      </button>
                      <p className="text-xs text-slate-500">
                        By {resource.authorName} - {resource.schoolOrDistrict}
                        {resource.city ? ` - ${resource.city}` : ''}
                      </p>
                      <p className="mt-1 text-sm text-slate-700">{resource.description}</p>
                      <p className="mt-2 text-sm text-slate-600">{resource.preview}</p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-amber-100 text-amber-800">{score}% match</Badge>
                      <p className="mt-2 text-xs text-slate-500">{resource.resourceType}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-teal-800">{explanation}</p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {resource.subjectTags.map((tag) => (
                      <Badge key={`${resource.id}-${tag}`} className="bg-slate-100 text-slate-700">
                        {tag}
                      </Badge>
                    ))}
                    {resource.gradeBands.map((tag) => (
                      <Badge key={`${resource.id}-${tag}`} className="bg-teal-50 text-teal-700">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setSelectedResource(resource)}>
                      Open Resource
                    </Button>
                    <Button variant="secondary" onClick={() => setPersonalizedResource(resource)}>
                      Personalize
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        addResourceToTeamDrive(resource, teacher.fullName);
                        pushToast('Saved to Team Drive');
                      }}
                    >
                      Save to Team Drive
                    </Button>
                  </div>
                </div>
              ))
            : null}

          {!loading && !filtered.length ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-5 text-sm text-slate-600">
              No resources match your filters.
            </p>
          ) : null}
        </div>
      </Card>

      <Modal
        open={Boolean(selectedResource)}
        onClose={() => setSelectedResource(null)}
        title={selectedResource?.title || 'Resource'}
        description={selectedResource ? `${selectedResource.resourceType} - ${selectedResource.gradeBands.join(', ')}` : ''}
        confirmLabel="Close"
        onConfirm={() => setSelectedResource(null)}
      >
        {selectedResource ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-700">{selectedResource.description}</p>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Resource Content</p>
              <div className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{selectedResource.body ?? selectedResource.preview}</div>
            </div>
            <a
              href={selectedResource.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              {selectedResourceLinkLabel}
            </a>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(personalizedResource)}
        onClose={() => setPersonalizedResource(null)}
        title={personalizedResource ? `Personalized: ${personalizedResource.title}` : 'Personalized Resource'}
        description={personalizedResource ? `${teacher.gradeLevels.join(', ')} - ${teacher.subjects[0]}` : ''}
        confirmLabel="Close"
        onConfirm={() => setPersonalizedResource(null)}
      >
        {personalizedResource && personalized ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Recommended for your classroom because...</p>
              <p className="mt-1 text-sm text-slate-700">{personalized.reason}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested modifications</p>
              <div className="mt-2 space-y-2 text-sm text-slate-700">
                {personalized.modifications.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Best use case</p>
              <p className="mt-1 text-sm text-slate-700">{personalized.useCase}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tips for implementation</p>
              <div className="mt-2 space-y-2 text-sm text-slate-700">
                {personalized.tips.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
