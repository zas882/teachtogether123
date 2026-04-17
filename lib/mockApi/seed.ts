import {
  AvailabilitySlot,
  ChatThread,
  ExperienceBand,
  MatchThread,
  MentorTeacher,
  PublishedResource,
  ResourceItem,
  StudentProfile,
  StudentUserProfile,
  Subject,
  SupportRequest,
  TeacherRequest,
  SupportType,
  TeacherProfile,
  TeachingNeed,
  TeachingStyle
} from '@/lib/types';
import {
  allSubjects,
  availabilityDays,
  availabilityWindows,
  gradeBands,
  mentorshipTags,
  resourceTypes,
  studentSupportTypes,
  googleDocsUrl,
  googleDriveFolderUrl,
  googleCalendarUrl,
  supportTypes
} from '@/lib/catalog';

const gradeSets = [['K-2'], ['3-5'], ['6-8'], ['9-12'], ['SPED'], ['3-5', '6-8'], ['K-2', 'SPED'], ['6-8', '9-12']];
const subjectSets: Subject[][] = [
  ['Phonics / Early Literacy', 'Reading Comprehension'],
  ['Writing / Composition', 'Grammar / Conventions'],
  ['Foundational Math / Numeracy', 'Algebra I'],
  ['Geometry', 'Algebra II / Precalculus'],
  ['Statistics', 'Algebra I'],
  ['Elementary Science', 'Biology'],
  ['Chemistry', 'Physics'],
  ['Environmental Science', 'Biology'],
  ['US History', 'Government / Civics'],
  ['World History', 'Geography'],
  ['Economics', 'Government / Civics'],
  ['SPED Inclusion', '504 / Accommodations'],
  ['SPED Resource', 'Dyslexia Support'],
  ['ESL / Bilingual Literacy', 'Reading Comprehension'],
  ['Gifted & Talented', 'Writing / Composition'],
  ['Computer Science', 'Career & Technical Education (CTE)'],
  ['Art', 'Music'],
  ['PE / Health', 'Foundational Math / Numeracy']
];

const needs: TeachingNeed[] = [
  'lesson planning',
  'classroom management',
  'differentiation',
  'assessment',
  'behavior support',
  'parent communication',
  'new teacher mentorship'
];

const styles: TeachingStyle[] = [
  'project-based',
  'direct instruction',
  'discussion-based',
  'blended learning',
  'inquiry-based'
];

const texasCampuses = [
  { school: 'Sunset Elementary', district: 'Dallas ISD', city: 'Dallas' },
  { school: 'Eastview Middle School', district: 'Austin ISD', city: 'Austin' },
  { school: 'River Oaks High', district: 'Houston ISD', city: 'Houston' },
  { school: 'Alamo Heights Prep', district: 'San Antonio ISD', city: 'San Antonio' },
  { school: 'Franklin STEM Academy', district: 'El Paso ISD', city: 'El Paso' },
  { school: 'Brazos K-8', district: 'Fort Worth ISD', city: 'Fort Worth' },
  { school: 'Lone Star Charter', district: 'Houston ISD', city: 'Houston' },
  { school: 'Travis Magnet School', district: 'Dallas ISD', city: 'Dallas' },
  { school: 'Mission Valley Middle', district: 'El Paso ISD', city: 'El Paso' },
  { school: 'Cedar Hills Middle School', district: 'Austin ISD', city: 'Austin' },
  { school: 'Southside Learning Academy', district: 'San Antonio ISD', city: 'San Antonio' },
  { school: 'Panther Creek High', district: 'Fort Worth ISD', city: 'Fort Worth' },
  { school: 'Westover Elementary', district: 'Arlington ISD', city: 'Arlington' },
  { school: 'Pearland Scholars Academy', district: 'Pearland ISD', city: 'Pearland' }
];

const firstNames = [
  'Monica', 'Caleb', 'Rhea', 'Jamal', 'Alyssa', 'Luis', 'Taylor', 'Hannah', 'Priya', 'Jordan',
  'Sofia', 'Evan', 'Destiny', 'Arjun', 'Kendra', 'Noah', 'Vanessa', 'Diego', 'Mallory', 'Brianna',
  'Rachel', 'Kevin', 'Naomi', 'Darius', 'Elena', 'Mason', 'Talia', 'Miguel', 'Nina', 'Isaiah',
  'Carmen', 'Julian', 'Mia', 'Andre', 'Leah', 'Xavier'
];

const lastNames = [
  'Rivera', 'Johnson', 'Patel', 'Carter', 'Nguyen', 'Martinez', 'Brooks', 'Lee', 'Shah', 'Williams',
  'Gutierrez', 'Ross', 'Hill', 'Menon', 'Moore', 'Kim', 'Flores', 'Torres', 'Reid', 'Scott'
];

const yearsPattern = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22];

const supportFocusCopy = [
  'Needs a dependable second adult during rotations.',
  'Looking to stabilize routines and transitions.',
  'Trying to protect planning time without lowering instructional quality.',
  'Needs stronger intervention blocks for a small group of students.',
  'Wants help managing grading and family communication follow-up.'
];

const mentorStrengthCopy = [
  'Practical coaching on classroom systems and first-year survival.',
  'Strong at lesson internalization and pacing under time pressure.',
  'Excellent at family communication and behavior reset plans.',
  'Known for building calm, consistent SPED-inclusive routines.',
  'Supports data-driven reteach plans without overcomplicating the work.'
];

const universities = [
  'UT Austin',
  'Texas State University',
  'Texas A&M University',
  'University of Houston',
  'UT Dallas',
  'Texas Woman\'s University',
  'Baylor University',
  'University of North Texas'
];

const majors = [
  'Education',
  'Psychology',
  'Mathematics',
  'English',
  'Biology',
  'Social Work',
  'Special Education',
  'History'
];

const studentNames = [
  'Emma Collins', 'Mateo Cruz', 'Ivy Zhang', 'Grace Turner', 'Carter Bennett', 'Amara Okafor', 'Leo Ramirez',
  'Maya White', 'Nikhil Rao', 'Sara Walker', 'Jalen Adams', 'Lila Brooks', 'Avery Nguyen', 'Omar Ali',
  'Zoe Simmons', 'Micah Reed', 'Nora Evans', 'Gianna Perez', 'Theo Long', 'Sydney Gray', 'Riley James',
  'Parker Chen', 'Addison Bell', 'Malik Turner', 'Haley Foster', 'Elias Gomez', 'Faith Bryant', 'Julissa Hernandez',
  'Ty Brooks', 'Maren Hughes', 'Quinn Alvarez', 'Reese Bryant', 'Sage Ramirez', 'Cole Whitman', 'Ariana Silva',
  'Brandon Ellis', 'Skye Owens', 'Milo Garcia', 'Tess Monroe', 'Jocelyn Green'
];

function bucketFromYears(years: number): ExperienceBand {
  if (years <= 2) return '0-2';
  if (years <= 5) return '3-5';
  if (years <= 10) return '6-10';
  return '10+';
}

function buildAvailability(seed: number): AvailabilitySlot[] {
  const slots: AvailabilitySlot[] = [];
  for (let i = 0; i < 4; i += 1) {
    const day = availabilityDays[(seed + i) % availabilityDays.length];
    const window = availabilityWindows[(seed + i * 2) % availabilityWindows.length];
    const slot = `${day} ${window}` as AvailabilitySlot;
    if (!slots.includes(slot)) slots.push(slot);
  }
  return slots;
}

function pickSupportTypes(seed: number): SupportType[] {
  return [supportTypes[seed % supportTypes.length], supportTypes[(seed + 2) % supportTypes.length]];
}

export function createTeacherPool(): TeacherProfile[] {
  const names: string[] = [];
  for (const first of firstNames) {
    for (const last of lastNames) names.push(`${first} ${last}`);
  }

  return names.slice(0, 72).map((fullName, idx) => {
    const campus = texasCampuses[idx % texasCampuses.length];
    const yearsExperience = yearsPattern[idx % yearsPattern.length];
    const gradeLevels = gradeSets[idx % gradeSets.length] as TeacherProfile['gradeLevels'];
    const subjects = subjectSets[idx % subjectSets.length];

    return {
      id: `teacher-${idx + 1}`,
      fullName,
      school: campus.school,
      district: campus.district,
      city: campus.city,
      gradeLevels,
      gradeBands: gradeLevels,
      subjects,
      yearsExperience,
      experienceBucket: bucketFromYears(yearsExperience),
      mentorshipTags: [mentorshipTags[idx % mentorshipTags.length], mentorshipTags[(idx + 2) % mentorshipTags.length]],
      mentorshipFocus: [
        mentorStrengthCopy[idx % mentorStrengthCopy.length],
        mentorStrengthCopy[(idx + 2) % mentorStrengthCopy.length]
      ],
      curriculum: idx % 2 ? 'TEKS aligned scope and sequence' : 'Interdisciplinary TEKS pacing with intervention blocks',
      teachingNeeds: [needs[idx % needs.length], needs[(idx + 3) % needs.length]],
      teachingStyle: [styles[idx % styles.length], styles[(idx + 1) % styles.length]],
      bio: `${campus.city} educator focused on practical collaboration, clear routines, and sustainable student support.`,
      availability: buildAvailability(idx),
      supportTypesNeeded: pickSupportTypes(idx),
      collaborationFormat: idx % 3 === 0 ? 'weekly call' : idx % 2 ? 'quick chat' : 'resource sharing only'
    };
  });
}

export function createStudentPool(): StudentProfile[] {
  return studentNames.map((name, idx) => {
    const city = texasCampuses[idx % texasCampuses.length].city;
    const subjectStrengths = subjectSets[(idx + 3) % subjectSets.length];
    const supportTypeSet = pickSupportTypes(idx + 1);

    return {
      id: `student-${idx + 1}`,
      name,
      university: universities[idx % universities.length],
      city,
      major: majors[idx % majors.length],
      graduationYear: 2026 + (idx % 3),
      interests: [
        supportTypeSet[0],
        subjectStrengths[0],
        idx % 4 === 0 ? 'bilingual classrooms' : idx % 4 === 1 ? 'SPED inclusion' : 'student confidence'
      ],
      availability: buildAvailability(idx + 2),
      preferredSupportWindows: [availabilityWindows[(idx + 1) % availabilityWindows.length]],
      skills: [
        supportTypeSet[0],
        idx % 2 === 0 ? 'classroom routines' : 'progress monitoring',
        idx % 3 === 0 ? 'family-ready prep packets' : 'small-group facilitation'
      ],
      supportTypes: supportTypeSet,
      subjectStrengths,
      gradeBandPreferences: gradeSets[(idx + 1) % gradeSets.length] as StudentProfile['gradeBandPreferences'],
      bio: `Future educator seeking consistent classroom reps in ${city}. Enjoys supporting teacher prep, small groups, and student relationship-building.`,
      tags: [idx % 2 ? 'nearby' : 'commuter', idx % 3 ? 'in-person' : 'flexible', idx % 4 ? 'weekly' : 'backup sub pool']
    };
  });
}

export const demoTeacher: TeacherProfile = {
  id: 'teacher-self',
  fullName: 'Alex Morgan',
  school: 'Cedar Hills Middle School',
  district: 'Austin ISD',
  city: 'Austin',
  gradeLevels: ['6-8'],
  gradeBands: ['6-8'],
  subjects: ['Foundational Math / Numeracy', 'Elementary Science'],
  yearsExperience: 2,
  experienceBucket: '0-2',
  mentorshipTags: ['new teacher mentorship', 'lesson planning'],
  mentorshipFocus: ['Needs feedback on routines, intervention grouping, and sustainable planning systems.'],
  curriculum: 'TEKS-based interdisciplinary blocks',
  teachingNeeds: ['classroom management', 'differentiation', 'assessment'],
  teachingStyle: ['project-based', 'blended learning'],
  bio: 'Second-year middle school teacher building strong routines and collaborative planning systems.',
  availability: ['Monday Afternoon', 'Tuesday Evening', 'Wednesday Afternoon', 'Thursday Evening'],
  supportTypesNeeded: ['small-group instruction', 'general classroom assistance'],
  collaborationFormat: 'quick chat'
};

export const demoStudent: StudentUserProfile = {
  id: 'student-self',
  name: 'Jordan Lee',
  university: 'UT Austin',
  city: 'Austin',
  major: 'Education',
  graduationYear: 2027,
  interests: ['teacher support', 'small-group instruction', 'middle school math'],
  availability: ['Monday Afternoon', 'Tuesday Afternoon', 'Wednesday Evening', 'Thursday Afternoon'],
  preferredSupportWindows: ['Afternoon'],
  skills: ['small-group facilitation', 'math tutoring', 'technology help'],
  supportTypes: ['small-group help', 'in-class support', 'one-on-one student support'],
  subjectStrengths: ['Foundational Math / Numeracy', 'Elementary Science'],
  gradeBandPreferences: ['6-8', '3-5'],
  bio: 'Future middle school teacher looking for steady classroom commitments where I can support math groups and teacher prep.',
  tags: ['nearby', 'weekly', 'in-person'],
  preferredCities: ['Austin', 'Round Rock'],
  savedRequestIds: ['request-2', 'request-6']
};

export function createSeedResources(): ResourceItem[] {
  return [
    {
      id: 'res-1',
      type: 'link',
      title: '6th Grade Fraction Rotation Board',
      url: googleDriveFolderUrl,
      addedBy: 'Monica Rivera',
      tags: ['Foundational Math / Numeracy', '6-8', 'activity', 'small-group instruction'],
      subjectTags: ['Foundational Math / Numeracy'],
      gradeBands: ['6-8'],
      resourceType: 'activity',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    },
    {
      id: 'res-2',
      type: 'file',
      title: 'Intervention Tracker - Week at a Glance',
      filename: 'intervention-tracker.pdf',
      fileSize: 240000,
      addedBy: 'Alex Morgan',
      tags: ['Elementary Science', '6-8', 'worksheet', 'grading / prep help'],
      subjectTags: ['Elementary Science'],
      gradeBands: ['6-8'],
      resourceType: 'worksheet',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString()
    },
    {
      id: 'res-3',
      type: 'link',
      title: 'Family Follow-Up Call Notes Template',
      url: googleDocsUrl,
      addedBy: 'Rhea Patel',
      tags: ['classroom management', 'parent communication', 'classroom management'],
      gradeBands: ['6-8'],
      resourceType: 'classroom management',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
    },
    {
      id: 'res-4',
      type: 'link',
      title: 'Weekly Support Calendar',
      url: googleCalendarUrl,
      addedBy: 'Alex Morgan',
      tags: ['6-8', 'planning', 'weekly check-in'],
      gradeBands: ['6-8'],
      resourceType: 'lesson plan',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
    }
  ];
}

export function createMentorPool(): MentorTeacher[] {
  return createTeacherPool().slice(0, 48).map((teacher, idx) => ({
    id: `mentor-${idx + 1}`,
    name: teacher.fullName,
    school: teacher.school,
    district: teacher.district ?? 'Texas District',
    city: teacher.city ?? 'Texas',
    yearsExperience: teacher.yearsExperience ?? 5,
    experienceBand: teacher.experienceBucket ?? '3-5',
    subjects: teacher.subjects,
    gradeBands: teacher.gradeLevels,
    mentorshipTags: teacher.mentorshipTags ?? ['lesson planning'],
    mentorshipTopics: [
      teacher.teachingNeeds[0],
      teacher.teachingNeeds[1],
      idx % 2 === 0 ? 'teacher wellness systems' : 'family communication'
    ],
    bio: `${teacher.bio} Often mentors newer teachers on building support systems that last through the semester.`,
    expertise: [
      teacher.subjects[0],
      teacher.teachingNeeds[0],
      idx % 2 === 0 ? 'new teacher onboarding' : 'team planning facilitation'
    ],
    availability: teacher.availability,
    teachingStyle: teacher.teachingStyle,
    supportFocus: [...teacher.teachingNeeds, ...(teacher.supportTypesNeeded ?? [])],
    reliabilityScore: 88 + (idx % 11),
    completedMentorships: 6 + (idx % 18)
  }));
}

export function createTeacherRequests(): TeacherRequest[] {
  const teachers = [demoTeacher, ...createTeacherPool()].slice(0, 30);

  return teachers.map((teacher, idx) => ({
    id: `request-${idx + 1}`,
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    school: teacher.school,
    district: teacher.district,
    city: teacher.city,
    gradeBands: teacher.gradeLevels,
    subjects: teacher.subjects,
    supportType: [
      ...(teacher.supportTypesNeeded ?? [supportTypes[idx % supportTypes.length]]),
      studentSupportTypes[idx % studentSupportTypes.length]
    ].filter((value, index, arr) => arr.indexOf(value) === index),
    teachingNeeds: teacher.teachingNeeds,
    availability: teacher.availability,
    notes:
      idx % 2 === 0
        ? 'Need a dependable support partner for small-group work and student check-ins during intervention blocks.'
        : 'Looking for recurring support with prep, transitions, and student-facing practice groups.',
    savedByStudentIds: idx % 5 === 0 ? ['student-self'] : [],
    interestedStudentIds: idx % 7 === 0 ? ['student-self'] : []
  }));
}

const resourcePrefixes = [
  'Ready-to-run',
  'Differentiated',
  'Collaborative',
  'Intervention-ready',
  'Low-prep',
  'Student-facing'
];

const resourceDescriptors = [
  'with reteach checks and facilitation notes',
  'for fast planning and clear handoff to support staff',
  'with built-in scaffolds and teacher talk moves',
  'with printable trackers and reflection prompts',
  'for classroom routines and smoother transitions',
  'with small-group pathways and extension options'
];

const curatedResourceBodies = [
  {
    title: 'Small-Group Reading Routine',
    subject: 'Reading Comprehension' as Subject,
    grades: ['K-2'] as const,
    type: 'activity' as const,
    description: 'A repeatable 15-minute guided reading routine with clear transitions and student roles.',
    preview: 'Includes opening script, decoding check, comprehension prompt, and exit note.',
    body:
      'Recommended flow:\n1. Start with a one-minute picture or title walk.\n2. Name one decoding target and one comprehension target.\n3. Read in short chunks with whisper-reading and immediate feedback.\n4. Pause for a turn-and-talk using a single sentence frame.\n5. End with a two-question exit note.\n\nTeacher notes:\nKeep groups to 4-5 students, pre-highlight the stopping points, and assign one visible task the rest of the class can sustain independently.',
    supportFocus: ['differentiation', 'classroom management help'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Behavior Reflection Template',
    subject: 'Reading Comprehension' as Subject,
    grades: ['3-5', '6-8'] as const,
    type: 'classroom management' as const,
    description: 'A student reflection sheet for quick reset conversations after a disruption.',
    preview: 'Short prompts help students name the trigger, impact, and next step.',
    body:
      'Student prompts:\n- What happened right before the choice I made?\n- How did my choice affect learning for me or others?\n- What can I do differently in the next ten minutes?\n- What support do I need from the teacher?\n\nImplementation tip:\nUse this as a re-entry tool, not a punishment. Pair it with a specific next action and a visible return-to-learning task.',
    supportFocus: ['classroom management', 'behavior support'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Math Intervention Number Talk',
    subject: 'Foundational Math / Numeracy' as Subject,
    grades: ['3-5'] as const,
    type: 'lesson plan' as const,
    description: 'A short intervention lesson for building flexibility with place value and explanation.',
    preview: 'Includes warm-up, teacher prompts, misconception checks, and exit ticket.',
    body:
      'Lesson sequence:\n1. Display 48 + 27 and ask students to solve mentally.\n2. Collect at least three strategies before naming one as the standard path.\n3. Use place-value language and a quick sketch to compare methods.\n4. Send students to two problem sets: one supported, one extension.\n5. Close with an exit ticket asking which strategy felt most efficient and why.',
    supportFocus: ['assessment', 'small-group instruction'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'ELL Scaffolding Guide for Science Labs',
    subject: 'Elementary Science' as Subject,
    grades: ['3-5', '6-8'] as const,
    type: 'worksheet' as const,
    description: 'Language supports for science directions, partner talk, and data collection.',
    preview: 'Provides sentence frames, visual supports, and chunked instructions.',
    body:
      'Use before the lab:\n- Preteach 5-7 high-frequency science words with a visual and gesture.\n- Add a bilingual picture glossary to each table.\n- Chunk the directions into numbered cards.\n\nUse during the lab:\n- Give one sentence frame for prediction and one for evidence.\n- Assign a recorder and a materials lead.\n- Pause every five minutes for a quick visual check on progress.',
    supportFocus: ['differentiation', 'classroom management help'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Parent Communication Template',
    subject: 'Reading Comprehension' as Subject,
    grades: ['K-2', '3-5'] as const,
    type: 'worksheet' as const,
    description: 'A ready-to-send family update template for academics, behavior, and support requests.',
    preview: 'Includes concise language, positive framing, and next-step options.',
    body:
      'Template:\nHello [Family Name],\nI wanted to share a quick update about [Student Name]. We are working on [skill/goal] in class. A strength I noticed this week was [specific positive]. One area we are continuing to practice is [specific need]. A helpful support at home would be [one concrete action]. Please let me know if you would like to talk more.\n\nWhy it works:\nThe message stays short, specific, and action-oriented.',
    supportFocus: ['parent communication', 'grading / prep help'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Literacy Mini-Lesson Outline',
    subject: 'Phonics / Early Literacy' as Subject,
    grades: ['K-2'] as const,
    type: 'lesson plan' as const,
    description: 'A 12-minute mini-lesson structure for introducing a decoding pattern without losing pacing.',
    preview: 'Names the teaching point, active engagement move, and independent transfer task.',
    body:
      'Mini-lesson outline:\n- Connection: remind students of the reading habit they already know.\n- Teaching point: introduce one sound-spelling pattern with two examples.\n- Model: think aloud while blending one word and noticing the pattern.\n- Active engagement: students practice with whiteboards or finger tapping.\n- Link: send students into independent reading with one clear look-for.\n\nKeep the lesson short and return to application quickly.',
    supportFocus: ['lesson planning', 'small-group instruction'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Exit Ticket Template',
    subject: 'US History' as Subject,
    grades: ['6-8', '9-12'] as const,
    type: 'assessment' as const,
    description: 'A three-part exit ticket that checks content understanding and confidence.',
    preview: 'Includes one multiple-choice, one short written response, and one confidence rating.',
    body:
      'Exit ticket structure:\n1. One quick fact or concept check.\n2. One short response asking students to explain, compare, or justify.\n3. A confidence scale from 1-4.\n\nTeacher use:\nSort answers into reteach tomorrow, check in with a few students, or ready for extension. Keep the prompt narrow enough to review in under ten minutes.',
    supportFocus: ['assessment', 'differentiation'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Classroom Management Strategy Sheet',
    subject: 'Reading Comprehension' as Subject,
    grades: ['K-2', '3-5', '6-8'] as const,
    type: 'classroom management' as const,
    description: 'A practical one-pager for tightening transitions and redirecting off-task behavior calmly.',
    preview: 'Covers pre-correction, visual cues, re-entry tasks, and concise language.',
    body:
      'Use this sequence:\n- Pre-correct before the transition with one sentence and one visible cue.\n- Time the transition and narrate what success looks like.\n- Redirect privately with a short script: what should be happening, what happens next.\n- If needed, give a re-entry task that restores momentum.\n- Debrief later, not during instruction.\n\nBest for teachers who need predictable routines more than new systems.',
    supportFocus: ['classroom management', 'behavior support'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Small-Group Math Rotation Tracker',
    subject: 'Foundational Math / Numeracy' as Subject,
    grades: ['6-8'] as const,
    type: 'worksheet' as const,
    description: 'A rotation tracker for intervention groups, independent work, and teacher conferences.',
    preview: 'Shows group order, materials checklist, and a quick note space for each station.',
    body:
      'Set up three columns: teacher table, partner practice, independent check. Add one row per group and a materials line under each station. Use the notes section to track which students need a conference, reteach, or extension next period. Share the tracker with student helpers so transitions stay tight.',
    supportFocus: ['small-group instruction', 'grading / prep help'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Bilingual Reading Conference Guide',
    subject: 'ESL / Bilingual Literacy' as Subject,
    grades: ['3-5', '6-8'] as const,
    type: 'activity' as const,
    description: 'A conference guide that supports bilingual readers through retell, vocabulary, and text evidence.',
    preview: 'Includes prompts in teacher-facing language with room for student notes.',
    body:
      'Conference prompts:\n- Tell me what is happening so far.\n- Which word or phrase feels important here?\n- What clue helped you understand that part?\n- Can you show me where the text supports your idea?\n\nSupport move:\nAllow a quick partner rehearsal before students respond in English. The goal is comprehension and evidence, not perfect syntax.',
    supportFocus: ['differentiation', 'one-on-one student support'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'Prep Checklist for Support Staff',
    subject: 'Elementary Science' as Subject,
    grades: ['3-5', '6-8'] as const,
    type: 'worksheet' as const,
    description: 'A concise checklist so a student support partner knows what to prep before class.',
    preview: 'Lists materials, copies, group assignments, and likely teacher handoffs.',
    body:
      'Before class:\n- Pull materials for each group.\n- Label any differentiated sets.\n- Check the teacher note for priority students.\n- Confirm where unfinished work should be collected.\n- Review one possible redirect or support script.\n\nThis works best when reused with the same format each week.',
    supportFocus: ['grading / prep help', 'general classroom assistance'] as Array<TeachingNeed | SupportType>
  },
  {
    title: 'SPED Inclusion Support Notes',
    subject: 'SPED Inclusion' as Subject,
    grades: ['SPED', '6-8'] as const,
    type: 'classroom management' as const,
    description: 'A planning sheet for identifying supports, accommodations, and likely friction points before a lesson.',
    preview: 'Helps teams coordinate who supports what, when, and how discreetly.',
    body:
      'Planning prompts:\n- What part of the lesson is most language-heavy?\n- Which students need access supports before the task starts?\n- What accommodation should be visible to the student partner?\n- What should the support adult say or avoid saying?\n- Where can students reset without losing dignity?\n\nUse this before collaborative lessons or observations.',
    supportFocus: ['differentiation', 'classroom management help'] as Array<TeachingNeed | SupportType>
  }
];

export function createPublishedResources(): PublishedResource[] {
  const teacherPool = createTeacherPool();
  const curated = curatedResourceBodies.map((resource, idx) => {
    const author = teacherPool[idx % teacherPool.length];
    return {
      id: `pub-curated-${idx + 1}`,
      title: resource.title,
      authorName: author.fullName,
      schoolOrDistrict: author.school,
      city: author.city,
      subjectTags: [resource.subject, allSubjects[(idx + 4) % allSubjects.length]],
      gradeBands: [...resource.grades],
      resourceType: resource.type,
      description: resource.description,
      preview: resource.preview,
      body: resource.body,
      supportFocus: resource.supportFocus,
      teachingStyle: [styles[idx % styles.length]],
      url: idx % 3 === 0 ? googleDriveFolderUrl : googleDocsUrl,
      createdAt: new Date(Date.now() - idx * 1000 * 60 * 50).toISOString()
    } satisfies PublishedResource;
  });

  const generated = Array.from({ length: 42 }).map((_, idx) => {
    const subject = allSubjects[idx % allSubjects.length];
    const grade = gradeBands[idx % gradeBands.length];
    const type = resourceTypes[idx % resourceTypes.length];
    const author = teacherPool[idx % teacherPool.length];
    const supportFocus = [
      needs[idx % needs.length],
      idx % 2 === 0 ? supportTypes[idx % supportTypes.length] : needs[(idx + 2) % needs.length]
    ];

    return {
      id: `pub-${idx + 1}`,
      title: `${resourcePrefixes[idx % resourcePrefixes.length]} ${subject} ${type}`,
      authorName: author.fullName,
      schoolOrDistrict: idx % 2 ? author.school : author.district ?? author.city ?? 'Texas Campus',
      city: author.city,
      subjectTags: [subject, allSubjects[(idx + 3) % allSubjects.length]],
      gradeBands: [grade, gradeBands[(idx + 2) % gradeBands.length]].filter((value, index, arr) => arr.indexOf(value) === index),
      resourceType: type,
      description: `${resourceDescriptors[idx % resourceDescriptors.length]}. Includes teacher notes, implementation steps, and a clear share-out format.`,
      preview: idx % 2 === 0 ? 'Preview includes pacing notes, mini-lesson flow, and printable student directions.' : 'Preview includes anchor charts, checkpoints, and extension ideas for mixed-readiness classrooms.',
      body:
        'Resource overview:\nThis sample resource includes a recommended objective, a sequence for delivery, quick differentiation options, and a short implementation note for support staff.\n\nSuggested use:\nUse during the first 15-20 minutes of an intervention block or as a reteach routine after reviewing exit-ticket patterns.',
      supportFocus,
      teachingStyle: [styles[idx % styles.length]],
      url: idx % 4 === 0 ? googleDriveFolderUrl : googleDocsUrl,
      createdAt: new Date(Date.now() - idx * 1000 * 60 * 45).toISOString()
    };
  });

  return [...curated, ...generated];
}

export function createSeedTeamThreads(memberNames: string[]): ChatThread[] {
  const now = Date.now();
  const channels: Array<{ channel: ChatThread['channel']; starter: Array<{ name: string; text: string }> }> = [
    {
      channel: 'General',
      starter: [
        { name: memberNames[0] ?? 'Monica Rivera', text: 'Morning team. Quick pulse check: who needs coverage or materials this week?' },
        { name: 'Alex Morgan', text: 'I need another adult during 6th grade math stations on Tuesday afternoon.' },
        { name: memberNames[1] ?? 'Caleb Johnson', text: 'I can swap in virtually for planning on Tuesday and upload my station tracker.' },
        { name: memberNames[2] ?? 'Rhea Patel', text: 'I added a reteach slide deck and family update template to Drive.' }
      ]
    },
    {
      channel: 'Resource Requests',
      starter: [
        { name: 'Alex Morgan', text: 'Looking for a low-prep fraction intervention set with clear differentiation moves.' },
        { name: memberNames[0] ?? 'Monica Rivera', text: 'Check the shared Docs folder. I tagged the warmups that worked with my multilingual group.' },
        { name: memberNames[1] ?? 'Caleb Johnson', text: 'Uploading a small-group checklist that keeps the TA aligned to the same objective.' }
      ]
    },
    {
      channel: 'Classroom Challenges',
      starter: [
        { name: memberNames[2] ?? 'Rhea Patel', text: 'Post-lunch transitions have been rough. What reset routine is working for everyone?' },
        { name: 'Alex Morgan', text: 'I need something that is calm and repeatable, not another long consequence ladder.' },
        { name: memberNames[0] ?? 'Monica Rivera', text: 'I use a 90-second reset script plus a visible re-entry task. Happy to walk through it on a call.' }
      ]
    }
  ];

  return channels.map((channelBlock, channelIdx) => ({
    id: `thread-team-${channelIdx + 1}`,
    participants: ['teacher-self', ...memberNames],
    type: 'team',
    title: `${channelBlock.channel} Channel`,
    channel: channelBlock.channel,
    messages: channelBlock.starter.map((message, idx) => ({
      id: `msg-seed-${channelIdx + 1}-${idx + 1}`,
      senderId: message.name === 'Alex Morgan' ? 'teacher-self' : `seed-${channelIdx}-${idx}`,
      senderName: message.name,
      text: message.text,
      timestamp: new Date(now - (channelIdx * 4 + idx + 1) * 1000 * 60 * 18).toISOString()
    }))
  }));
}

export function createSeedStudentTeacherThreads(): ChatThread[] {
  const now = Date.now();
  return [
    {
      id: 'thread-student-match-1',
      participants: ['teacher-self', 'student-self'],
      type: 'student',
      title: 'Jordan Lee',
      messages: [
        {
          id: 'msg-student-seed-1',
          senderId: 'student-self',
          senderName: 'Jordan Lee',
          text: "Hi, I'd love to help with small-group math support on Tuesday afternoon.",
          timestamp: new Date(now - 1000 * 60 * 90).toISOString()
        },
        {
          id: 'msg-student-seed-2',
          senderId: 'teacher-self',
          senderName: 'Alex Morgan',
          text: 'That timing works well. I can share the group list and reteach materials before class.',
          timestamp: new Date(now - 1000 * 60 * 68).toISOString()
        }
      ]
    },
    {
      id: 'thread-student-match-2',
      participants: ['teacher-2', 'student-self'],
      type: 'student',
      title: 'Monica Rivera',
      messages: [
        {
          id: 'msg-student-seed-3',
          senderId: 'teacher-2',
          senderName: 'Monica Rivera',
          text: 'Thanks for expressing interest. Could you support reading conferences on Thursday morning?',
          timestamp: new Date(now - 1000 * 60 * 130).toISOString()
        }
      ]
    }
  ];
}

export function createSeedStudentMatches(): MatchThread[] {
  return [
    {
      id: 'match-1',
      teacherId: 'teacher-self',
      teacherName: 'Alex Morgan',
      studentId: 'student-self',
      studentName: 'Jordan Lee',
      supportType: 'small-group instruction',
      school: 'Cedar Hills Middle School',
      gradeBands: ['6-8'],
      subjects: ['Foundational Math / Numeracy', 'Elementary Science'],
      status: 'active',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
      chatThreadId: 'thread-student-match-1'
    },
    {
      id: 'match-2',
      teacherId: 'teacher-2',
      teacherName: 'Monica Rivera',
      studentId: 'student-self',
      studentName: 'Jordan Lee',
      supportType: 'one-on-one student support',
      school: 'Sunset Elementary',
      gradeBands: ['3-5'],
      subjects: ['Reading Comprehension'],
      status: 'active',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      chatThreadId: 'thread-student-match-2'
    }
  ];
}

export function createSeedSupportRequests(): SupportRequest[] {
  return [
    {
      id: 'support-seed-1',
      teacherId: 'teacher-self',
      studentId: 'student-self',
      datetime: new Date(Date.now() + 1000 * 60 * 60 * 28).toISOString(),
      duration: 75,
      type: 'small-group help',
      notes: 'Run fraction intervention group during 3rd period.',
      status: 'confirmed'
    },
    {
      id: 'support-seed-2',
      teacherId: 'teacher-2',
      studentId: 'student-self',
      datetime: new Date(Date.now() + 1000 * 60 * 60 * 52).toISOString(),
      duration: 60,
      type: 'prep help',
      notes: 'Prep bilingual reading packets and conference notes.',
      status: 'pending'
    },
    {
      id: 'support-seed-3',
      teacherId: 'teacher-self',
      studentId: 'student-3',
      datetime: new Date(Date.now() + 1000 * 60 * 60 * 80).toISOString(),
      duration: 60,
      type: 'classroom coverage',
      notes: 'Support math station rotation.',
      status: 'confirmed'
    }
  ];
}
