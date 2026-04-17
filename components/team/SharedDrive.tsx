'use client';

import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ResourceItem } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { getResources, saveResources } from '@/lib/mockApi/storage';
import { useToast } from '@/components/ui/toast';
import { allSubjects, googleDriveFolderUrl } from '@/lib/catalog';

type Props = {
  teacherName: string;
};

function createResourceId() {
  return `res-${Math.random().toString(36).slice(2, 9)}`;
}

export function SharedDrive({ teacherName }: Props) {
  const { pushToast } = useToast();
  const [resources, setResources] = useState<ResourceItem[]>(() => getResources());
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');

  const filtered = useMemo(() => {
    return resources.filter((resource) => {
      const searchHit =
        resource.title.toLowerCase().includes(query.toLowerCase()) ||
        resource.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()));
      const subjectHit = !subjectFilter || resource.tags.includes(subjectFilter);
      const gradeHit = !gradeFilter || resource.tags.includes(gradeFilter);
      return searchHit && subjectHit && gradeHit;
    });
  }, [resources, query, subjectFilter, gradeFilter]);

  const addResource = (item: ResourceItem) => {
    const next = [item, ...resources];
    setResources(next);
    saveResources(next);
  };

  const onAddLink = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !url.trim()) return;
    addResource({
      id: createResourceId(),
      type: 'link',
      title: title.trim(),
      url: url.trim(),
      addedBy: teacherName,
      tags: ['Foundational Math / Numeracy', '6-8'],
      subjectTags: ['Foundational Math / Numeracy'],
      gradeBands: ['6-8'],
      resourceType: 'lesson plan',
      createdAt: new Date().toISOString()
    });
    setTitle('');
    setUrl('');
    pushToast('Resource link saved');
  };

  const onSampleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    addResource({
      id: createResourceId(),
      type: 'file',
      title: file.name,
      filename: file.name,
      fileSize: file.size,
      addedBy: teacherName,
      tags: ['Reading Comprehension', '3-5'],
      subjectTags: ['Reading Comprehension'],
      gradeBands: ['3-5'],
      resourceType: 'worksheet',
      createdAt: new Date().toISOString()
    });
    event.target.value = '';
    pushToast('File added to shared drive');
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-900">Shared Drive</h3>
        <a href={googleDriveFolderUrl} target="_blank" rel="noreferrer">
          <Button variant="secondary">Open Team Drive</Button>
        </a>
      </div>

      <form onSubmit={onAddLink} className="mt-4 grid gap-2 md:grid-cols-[1fr_1fr_auto]">
        <Input aria-label="Link title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Link title" />
        <Input aria-label="Link URL" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
        <Button type="submit">Add Link</Button>
      </form>

      <div className="mt-2">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <span className="rounded-md border border-slate-300 px-3 py-2">Upload sample file</span>
          <input type="file" className="hidden" onChange={onSampleUpload} aria-label="Upload sample file" />
        </label>
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-3">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resources" />
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Subject
          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
          >
            <option value="">Select subject</option>
            {allSubjects.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Grade Band
          <select
            aria-label="Filter by grade"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700"
          >
            <option value="">Select grade band</option>
            {['K-2', '3-5', '6-8', '9-12', 'SPED'].map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 space-y-2">
        {!resources.length ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-5 text-sm text-slate-600">
            No resources yet-add your first resource for your team.
          </p>
        ) : null}

        {resources.length > 0 && !filtered.length ? (
          <p className="text-sm text-slate-500">No resources match your filters.</p>
        ) : null}

        {filtered.map((item) => (
          <div key={item.id} className="rounded-lg border border-slate-200 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">
                  Added by {item.addedBy} on {formatDate(item.createdAt)}
                </p>
                {item.url ? (
                  <a href={item.url} target="_blank" rel="noreferrer" className="text-xs text-teal-700 underline">
                    {item.url}
                  </a>
                ) : null}
              </div>
              <Badge className="bg-amber-100 text-amber-800">{item.type}</Badge>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.tags.map((tag, index) => (
                <Badge key={`${item.id}-${tag}-${index}`} className="bg-slate-100 text-slate-700">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
