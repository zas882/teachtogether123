'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  availabilityOptions,
  citySuggestions,
  gradeOptions,
  groupedSubjectOptions,
  studentSkillOptions,
  studentSupportTypeOptions,
  universitySuggestions
} from '@/components/onboarding/constants';
import { StudentUserProfile } from '@/lib/types';
import { getStudentProfile, saveCurrentRole, saveStudentProfile } from '@/lib/mockApi/storage';

const steps = ['About You', 'Support Fit', 'Availability', 'Review'];

function toggleArray<T extends string>(arr: T[], value: T, max?: number) {
  if (arr.includes(value)) return arr.filter((v) => v !== value);
  if (max && arr.length >= max) return arr;
  return [...arr, value];
}

export function StudentOnboardingWizard() {
  const router = useRouter();
  const initial = getStudentProfile();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [form, setForm] = useState<StudentUserProfile>(initial);

  const progress = ((step + 1) / steps.length) * 100;

  const summaryItems = useMemo(
    () => [
      ['Name', form.name],
      ['University', form.university],
      ['Major', form.major],
      ['Graduation year', String(form.graduationYear ?? '')],
      ['Grade bands', form.gradeBandPreferences.join(', ')],
      ['Subjects', form.subjectStrengths.join(', ')],
      ['Skills', form.skills.join(', ')],
      ['Support types', form.supportTypes.join(', ')],
      ['Cities', (form.preferredCities ?? []).join(', ')],
      ['Availability', form.availability.join(', ')]
    ],
    [form]
  );

  const validateStep = (index: number) => {
    const nextErrors: string[] = [];
    if (index === 0) {
      if (!form.name.trim()) nextErrors.push('Full name is required.');
      if (!form.university.trim()) nextErrors.push('University is required.');
      if (!form.major.trim()) nextErrors.push('Major is required.');
    }
    if (index === 1) {
      if (!form.gradeBandPreferences.length) nextErrors.push('Select at least one preferred grade band.');
      if (!form.subjectStrengths.length) nextErrors.push('Select at least one preferred subject.');
      if (!form.skills.length) nextErrors.push('Select at least one skill.');
      if (!form.supportTypes.length) nextErrors.push('Select at least one support type.');
    }
    if (index === 2) {
      if (!form.availability.length) nextErrors.push('Select at least one availability slot.');
      if (!form.city?.trim() && !(form.preferredCities ?? []).length) nextErrors.push('Add a city or preferred school locations.');
      if (!form.bio.trim()) nextErrors.push('Add a short bio.');
    }
    setErrors(nextErrors);
    return nextErrors.length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    if (step === steps.length - 1) {
      saveCurrentRole('student');
      saveStudentProfile(form);
      router.push('/student/dashboard');
      return;
    }
    setStep((prev) => prev + 1);
  };

  const back = () => {
    setErrors([]);
    setStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <Card className="mx-auto w-full max-w-4xl p-5 md:p-8">
      <p className="text-sm font-semibold text-teal-700">
        Step {step + 1} of {steps.length}
      </p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900">{steps[step]}</h1>
      <div className="mt-3 h-2 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-teal-600" style={{ width: `${progress}%` }} aria-hidden="true" />
      </div>

      {errors.length ? (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      ) : null}

      <div className="mt-5 space-y-5">
        {step === 0 ? (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Full name
                <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Graduation year
                <Input
                  type="number"
                  value={form.graduationYear ?? ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, graduationYear: Number(e.target.value) || undefined }))}
                />
              </label>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              University / college
              <Input
                list="university-options"
                value={form.university}
                onChange={(e) => setForm((prev) => ({ ...prev, university: e.target.value }))}
              />
            </label>
            <datalist id="university-options">
              {universitySuggestions.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            <label className="block text-sm font-medium text-slate-700">
              Major
              <Input value={form.major} onChange={(e) => setForm((prev) => ({ ...prev, major: e.target.value }))} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Interests in education
              <Input
                value={form.interests.join(', ')}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    interests: e.target.value
                      .split(',')
                      .map((item) => item.trim())
                      .filter(Boolean)
                  }))
                }
                placeholder="e.g. student support, bilingual classrooms, middle school math"
              />
            </label>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <div>
              <p className="text-sm font-medium text-slate-700">Preferred grade bands</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {gradeOptions.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, gradeBandPreferences: toggleArray(prev.gradeBandPreferences, grade) }))
                    }
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.gradeBandPreferences.includes(grade)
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
              <p className="text-sm font-medium text-slate-700">Preferred subjects</p>
              <div className="mt-2 space-y-3">
                {groupedSubjectOptions.map((group) => (
                  <div key={group.group} className="rounded-lg border border-slate-200 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{group.group}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {group.options.map((subject) => (
                        <button
                          key={subject}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, subjectStrengths: toggleArray(prev.subjectStrengths, subject) }))
                          }
                          className={`rounded-full border px-3 py-1 text-sm ${
                            form.subjectStrengths.includes(subject)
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

            <div>
              <p className="text-sm font-medium text-slate-700">Skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {studentSkillOptions.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, skills: toggleArray(prev.skills, skill) }))}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.skills.includes(skill)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700">Support types</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {studentSupportTypeOptions.map((supportType) => (
                  <button
                    key={supportType}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, supportTypes: toggleArray(prev.supportTypes, supportType) }))}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.supportTypes.includes(supportType)
                        ? 'border-teal-600 bg-teal-100 text-teal-800'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {supportType}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div>
              <p className="text-sm font-medium text-slate-700">Availability</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {availabilityOptions.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, availability: toggleArray(prev.availability, slot) }))}
                    className={`rounded-lg border px-3 py-2 text-sm ${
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

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Current city
                <Input list="student-city-options" value={form.city ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Preferred school locations
                <Input
                  value={(form.preferredCities ?? []).join(', ')}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      preferredCities: e.target.value
                        .split(',')
                        .map((item) => item.trim())
                        .filter(Boolean)
                    }))
                  }
                  placeholder="Austin, Round Rock, Dallas"
                />
              </label>
            </div>
            <datalist id="student-city-options">
              {citySuggestions.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>

            <label className="block text-sm font-medium text-slate-700">
              Short bio / motivation
              <Input
                value={form.bio}
                onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Why do you want to support teachers and students?"
              />
            </label>
          </>
        ) : null}

        {step === 3 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Review your student support profile before opening your dashboard.</p>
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
        <Button onClick={next}>{step === steps.length - 1 ? 'Open student dashboard' : 'Continue'}</Button>
      </div>
    </Card>
  );
}
