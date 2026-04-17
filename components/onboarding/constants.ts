import { AvailabilitySlot, GradeLevel, TeachingNeed, TeachingStyle } from '@/lib/types';
import { availabilityDays, availabilityWindows, studentSupportTypes, subjectGroups, supportTypes } from '@/lib/catalog';

export const schoolSuggestions = [
  'Sunset Elementary',
  'Eastview Middle School',
  'River Oaks High',
  'Cedar Hills Middle School',
  'Travis Elementary'
];

export const curriculumSuggestions = [
  'TEKS aligned pacing',
  'Project-based interdisciplinary units',
  'Balanced literacy framework',
  'STEM blended learning blocks'
];

export const gradeOptions: GradeLevel[] = ['K-2', '3-5', '6-8', '9-12', 'SPED'];
export const groupedSubjectOptions = subjectGroups;
export const needOptions: TeachingNeed[] = [
  'lesson planning',
  'classroom management',
  'differentiation',
  'assessment',
  'behavior support',
  'parent communication',
  'new teacher mentorship'
];
export const styleOptions: TeachingStyle[] = [
  'project-based',
  'direct instruction',
  'discussion-based',
  'blended learning',
  'inquiry-based'
];
export const availabilityOptions: AvailabilitySlot[] = availabilityDays.flatMap((day) =>
  availabilityWindows.map((window) => `${day} ${window}` as AvailabilitySlot)
);
export const supportTypeOptions = supportTypes;
export const studentSupportTypeOptions = studentSupportTypes;
export const studentSkillOptions = [
  'classroom management support',
  'math tutoring',
  'reading support',
  'small-group facilitation',
  'grading / prep',
  'behavior support',
  'technology help',
  'bilingual / ESL support'
];
export const universitySuggestions = [
  'UT Austin',
  'Texas State University',
  'Texas A&M University',
  'University of Houston',
  'UT Dallas',
  'Texas Woman\'s University',
  'Baylor University',
  'University of North Texas'
];
export const citySuggestions = ['Austin', 'Dallas', 'Houston', 'San Antonio', 'Fort Worth', 'El Paso', 'Arlington', 'Pearland'];
export const collabOptions = ['quick chat', 'weekly call', 'resource sharing only'] as const;
