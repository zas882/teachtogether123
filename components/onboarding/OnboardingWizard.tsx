'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  availabilityOptions,
  collabOptions,
  curriculumSuggestions,
  gradeOptions,
  groupedSubjectOptions,
  needOptions,
  schoolSuggestions,
  styleOptions,
  supportTypeOptions
} from './constants';
import { TeacherProfile } from '@/lib/types';
import { getTeacherProfile, saveCurrentRole, saveTeacherProfile } from '@/lib/mockApi/storage';

const steps = ['About You', 'Teaching Context', 'Support Preferences', 'Review'];

function toggleArray<T extends string>(arr: T[], value: T, max?: number) {
  if (arr.includes(value)) return arr.filter((v) => v !== value);
  if (max && arr.length >= max) return arr;
  return [...arr, value];
}

export function OnboardingWizard() {
  const router = useRouter();
  type OnboardingForm = Omit<TeacherProfile, 'collaborationFormat'> & {
    collaborationFormat: TeacherProfile['collaborationFormat'] | '';
  };

  const emptyForm: OnboardingForm = {
    id: 'teacher-self',
    fullName: '',
    school: '',
    district: '',
    city: '',
    gradeLevels: [],
    gradeBands: [],
    subjects: [],
    yearsExperience: undefined,
    experienceBucket: undefined,
    mentorshipTags: [],
    mentorshipFocus: [],
    curriculum: '',
    teachingNeeds: [],
    teachingStyle: [],
    bio: '',
    availability: [],
    supportTypesNeeded: [],
    collaborationFormat: ''
  };

  const toForm = (profile: TeacherProfile): OnboardingForm => ({
    ...profile,
    collaborationFormat: profile.collaborationFormat
  });

  const isSeededDemoProfile = (profile: TeacherProfile) =>
    profile.id === 'teacher-self' && profile.fullName === 'Alex Morgan' && profile.school === 'Cedar Hills Middle School';

  const initial = getTeacherProfile();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [form, setForm] = useState<OnboardingForm>(() => (isSeededDemoProfile(initial) ? emptyForm : toForm(initial)));

  const progress = ((step + 1) / steps.length) * 100;

  const summaryItems = useMemo(
    () => [
      ['Name', form.fullName],
      ['School', form.school],
      ['District', form.district || 'Not provided'],
      ['Grades', form.gradeLevels.join(', ')],
      ['Subjects', form.subjects.join(', ')],
      ['Curriculum', form.curriculum],
      ['Needs', form.teachingNeeds.join(', ')],
      ['Student support types', (form.supportTypesNeeded ?? []).join(', ')],
      ['Style', form.teachingStyle.join(', ')],
      ['Availability', form.availability.join(', ')],
      ['Collaboration', form.collaborationFormat]
    ],
    [form]
  );

  const validateStep = (index: number) => {
    const nextErrors: string[] = [];
    if (index === 0) {
      if (!form.fullName.trim()) nextErrors.push('Full name is required.');
      if (!form.school.trim()) nextErrors.push('School is required.');
    }
    if (index === 1) {
      if (!form.gradeLevels.length) nextErrors.push('Select at least one grade level.');
      if (!form.subjects.length) nextErrors.push('Select at least one subject.');
      if (!form.curriculum.trim()) nextErrors.push('Curriculum is required.');
    }
    if (index === 2) {
      if (!form.teachingNeeds.length) nextErrors.push('Pick at least one teaching need.');
      if (!form.supportTypesNeeded?.length) nextErrors.push('Select the kind of classroom support you need.');
      if (!form.teachingStyle.length) nextErrors.push('Choose one or two teaching styles.');
      if (!form.availability.length) nextErrors.push('Select at least one availability option.');
      if (!form.collaborationFormat) nextErrors.push('Choose collaboration format.');
    }

    setErrors(nextErrors);
    return nextErrors.length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    if (step === steps.length - 1) {
      saveTeacherProfile({
        ...form,
        collaborationFormat: form.collaborationFormat as TeacherProfile['collaborationFormat']
      });
      saveCurrentRole('teacher');
      router.push('/matching');
      return;
    }
    setStep((prev) => prev + 1);
  };

  const back = () => {
    setErrors([]);
    setStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <Card className="mx-auto w-full max-w-3xl p-5 md:p-8">
      <p className="text-sm font-semibold text-teal-700">
        Step {step + 1} of {steps.length}
      </p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900">{steps[step]}</h1>
      <div className="mt-3 h-2 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-teal-600" style={{ width: `${progress}%` }} aria-hidden="true" />
      </div>

      {errors.length ? (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" aria-live="polite">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      ) : null}

      <div className="mt-5 space-y-5">
        {step === 0 ? (
          <>
            <label className="block text-sm font-medium text-slate-700">
              Full name
              <Input
                value={form.fullName}
                onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="e.g., Alex Morgan"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              School
              <Input
                list="school-options"
                value={form.school}
                onChange={(e) => setForm((prev) => ({ ...prev, school: e.target.value }))}
                placeholder="Start typing your school"
              />
            </label>
            <datalist id="school-options">
              {schoolSuggestions.map((school) => (
                <option key={school} value={school} />
              ))}
            </datalist>
            <label className="block text-sm font-medium text-slate-700">
              District (optional)
              <Input
                value={form.district || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, district: e.target.value }))}
                placeholder="e.g., Austin ISD"
              />
            </label>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <div>
              <p className="text-sm font-medium text-slate-700">Grade level(s)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {gradeOptions.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, gradeLevels: toggleArray(prev.gradeLevels, grade) }))}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.gradeLevels.includes(grade)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">Subject(s)</p>
              <div className="mt-2 space-y-3">
                {groupedSubjectOptions.map((group) => (
                  <div key={group.group} className="rounded-lg border border-slate-200 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{group.group}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {group.options.map((subject) => (
                        <button
                          key={subject}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, subjects: toggleArray(prev.subjects, subject) }))}
                          className={`rounded-full border px-3 py-1 text-sm ${
                            form.subjects.includes(subject)
                              ? 'border-teal-600 bg-teal-100 text-teal-800'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {subject}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              Curriculum
              <Input
                list="curriculum-options"
                value={form.curriculum}
                onChange={(e) => setForm((prev) => ({ ...prev, curriculum: e.target.value }))}
                placeholder="Describe your curriculum"
              />
            </label>
            <datalist id="curriculum-options">
              {curriculumSuggestions.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div>
              <p className="text-sm font-medium text-slate-700">Teaching needs</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {needOptions.map((need) => (
                  <button
                    key={need}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, teachingNeeds: toggleArray(prev.teachingNeeds, need) }))}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.teachingNeeds.includes(need)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {need}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700">Student support needed</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {supportTypeOptions.map((supportType) => (
                  <button
                    key={supportType}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        supportTypesNeeded: toggleArray(prev.supportTypesNeeded ?? [], supportType)
                      }))
                    }
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.supportTypesNeeded?.includes(supportType)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {supportType}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700">Teaching style (choose up to 2)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {styleOptions.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, teachingStyle: toggleArray(prev.teachingStyle, style, 2) }))
                    }
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.teachingStyle.includes(style)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700">Support availability</p>
              <p className="mt-1 text-xs text-slate-500">Select the weekly windows when a college student or mentor can realistically support you.</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {availabilityOptions.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, availability: toggleArray(prev.availability, slot) }))}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.availability.includes(slot)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700">Preferred collaboration format</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {collabOptions.map((format) => (
                  <button
                    key={format}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, collaborationFormat: format }))}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.collaborationFormat === format
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {format}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Review your profile before matching.</p>
            {summaryItems.map(([label, value]) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <span className="text-sm font-medium text-slate-700">{label}</span>
                <Badge className="bg-slate-100 text-slate-800">{value}</Badge>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <Button variant="secondary" onClick={back} disabled={step === 0}>
          Back
        </Button>
        <Button onClick={next}>{step === steps.length - 1 ? 'Find my team' : 'Continue'}</Button>
      </div>
    </Card>
  );
}
