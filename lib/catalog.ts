import {
  AvailabilityDay,
  AvailabilityWindow,
  GradeLevel,
  Subject,
  ResourceKind,
  ExperienceBand,
  StudentSupportType,
  SupportType
} from '@/lib/types';

export const subjectGroups: Array<{ group: string; options: Subject[] }> = [
  {
    group: 'ELA / Literacy',
    options: [
      'Phonics / Early Literacy',
      'Reading Comprehension',
      'Writing / Composition',
      'Grammar / Conventions',
      'ESL / Bilingual Literacy'
    ]
  },
  {
    group: 'Math',
    options: ['Foundational Math / Numeracy', 'Algebra I', 'Geometry', 'Algebra II / Precalculus', 'Statistics']
  },
  {
    group: 'Science',
    options: ['Elementary Science', 'Biology', 'Chemistry', 'Physics', 'Environmental Science']
  },
  {
    group: 'Social Studies',
    options: ['US History', 'World History', 'Government / Civics', 'Economics', 'Geography']
  },
  {
    group: 'Special Programs',
    options: ['SPED Inclusion', 'SPED Resource', '504 / Accommodations', 'Dyslexia Support', 'Gifted & Talented']
  },
  {
    group: 'Electives',
    options: ['Computer Science', 'Art', 'Music', 'PE / Health', 'Career & Technical Education (CTE)']
  }
];

export const allSubjects: Subject[] = subjectGroups.flatMap((group) => group.options);

export const gradeBands: GradeLevel[] = ['K-2', '3-5', '6-8', '9-12', 'SPED'];

export const resourceTypes: ResourceKind[] = [
  'lesson plan',
  'worksheet',
  'slides',
  'activity',
  'assessment',
  'classroom management'
];

export const mentorshipTags = [
  'new teacher mentorship',
  'lesson planning',
  'classroom culture',
  'assessment strategy',
  'SPED supports',
  'family communication',
  'instructional coaching'
] as const;

export const experienceBands: ExperienceBand[] = ['0-2', '3-5', '6-10', '10+'];

export const availabilityDays: AvailabilityDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const availabilityWindows: AvailabilityWindow[] = ['Morning', 'Afternoon', 'Evening'];

export const supportTypes: SupportType[] = [
  'classroom management help',
  'small-group instruction',
  'grading / prep help',
  'one-on-one student support',
  'general classroom assistance'
];

export const studentSupportTypes: StudentSupportType[] = [
  'in-class support',
  'small-group help',
  'one-on-one student support',
  'prep / grading help',
  'classroom organization'
];

export const googleDriveFolderUrl =
  'https://drive.google.com/drive/folders/1XxjwIFMKawKbbMgGnm9Rsj2jdw_k2lwU?dmr=1&ec=wgc-drive-%5Bmodule%5D-goto';
export const googleDocsUrl = 'https://docs.google.com';
export const googleCalendarUrl = 'https://calendar.google.com';
export const googleDriveUrl = 'https://drive.google.com';
