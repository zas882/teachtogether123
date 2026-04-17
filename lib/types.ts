export type GradeLevel = 'K-2' | '3-5' | '6-8' | '9-12' | 'SPED';
export type AvailabilityDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
export type AvailabilityWindow = 'Morning' | 'Afternoon' | 'Evening';
export type AvailabilitySlot = `${AvailabilityDay} ${AvailabilityWindow}`;
export type UserRole = 'teacher' | 'student';
export type Subject =
  | 'Phonics / Early Literacy'
  | 'Reading Comprehension'
  | 'Writing / Composition'
  | 'Grammar / Conventions'
  | 'ESL / Bilingual Literacy'
  | 'Foundational Math / Numeracy'
  | 'Algebra I'
  | 'Geometry'
  | 'Algebra II / Precalculus'
  | 'Statistics'
  | 'Elementary Science'
  | 'Biology'
  | 'Chemistry'
  | 'Physics'
  | 'Environmental Science'
  | 'US History'
  | 'World History'
  | 'Government / Civics'
  | 'Economics'
  | 'Geography'
  | 'SPED Inclusion'
  | 'SPED Resource'
  | '504 / Accommodations'
  | 'Dyslexia Support'
  | 'Gifted & Talented'
  | 'Computer Science'
  | 'Art'
  | 'Music'
  | 'PE / Health'
  | 'Career & Technical Education (CTE)';
export type TeachingNeed =
  | 'lesson planning'
  | 'classroom management'
  | 'differentiation'
  | 'assessment'
  | 'behavior support'
  | 'parent communication'
  | 'new teacher mentorship';
export type SupportType =
  | 'classroom management help'
  | 'small-group instruction'
  | 'grading / prep help'
  | 'one-on-one student support'
  | 'general classroom assistance';
export type StudentSupportType =
  | 'in-class support'
  | 'small-group help'
  | 'one-on-one student support'
  | 'prep / grading help'
  | 'classroom organization';
export type TeachingStyle =
  | 'project-based'
  | 'direct instruction'
  | 'discussion-based'
  | 'blended learning'
  | 'inquiry-based';

export type TeacherProfile = {
  id: string;
  fullName: string;
  school: string;
  district?: string;
  city?: string;
  gradeLevels: GradeLevel[];
  gradeBands?: GradeLevel[];
  subjects: Subject[];
  yearsExperience?: number;
  experienceBucket?: ExperienceBand;
  mentorshipTags?: string[];
  curriculum: string;
  teachingNeeds: TeachingNeed[];
  teachingStyle: TeachingStyle[];
  bio?: string;
  availability: AvailabilitySlot[];
  supportTypesNeeded?: SupportType[];
  mentorshipFocus?: string[];
  collaborationFormat: 'quick chat' | 'weekly call' | 'resource sharing only';
};

export type TeacherMatch = {
  teacher: TeacherProfile;
  score: number;
  tags: string[];
  explanation?: string;
};

export type Team = {
  id: string;
  name: string;
  members: TeacherMatch[];
};

export type Message = {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
};

export type ChatThread = {
  id: string;
  participants: string[];
  type: 'team' | 'student' | 'mentor';
  title: string;
  channel?: 'General' | 'Resource Requests' | 'Classroom Challenges';
  messages: Message[];
};

export type ResourceItem = {
  id: string;
  type: 'link' | 'file';
  title: string;
  url?: string;
  filename?: string;
  fileSize?: number;
  addedBy: string;
  tags: string[];
  resourceType?: ResourceKind;
  subjectTags?: Subject[];
  gradeBands?: GradeLevel[];
  createdAt: string;
};

export type StudentProfile = {
  id: string;
  name: string;
  university: string;
  city?: string;
  major: string;
  graduationYear?: number;
  interests: string[];
  availability: AvailabilitySlot[];
  preferredSupportWindows?: AvailabilityWindow[];
  skills: string[];
  supportTypes: Array<SupportType | StudentSupportType>;
  subjectStrengths: Subject[];
  gradeBandPreferences: GradeLevel[];
  bio: string;
  tags: string[];
};

export type StudentUserProfile = StudentProfile & {
  preferredCities?: string[];
  savedRequestIds?: string[];
};

export type StudentMatch = {
  student: StudentProfile;
  score: number;
  explanation: string;
  reasons: string[];
  overlappingAvailability: AvailabilitySlot[];
};

export type SupportRequest = {
  id: string;
  teacherId: string;
  studentId: string;
  datetime: string;
  duration: number;
  type: 'small-group help' | '1:1 tutoring' | 'classroom coverage' | 'prep help';
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed';
};

export type MatchThread = {
  id?: string;
  teacherId: string;
  teacherName: string;
  studentId: string;
  studentName?: string;
  supportType?: string;
  school?: string;
  gradeBands?: GradeLevel[];
  subjects?: Subject[];
  status?: 'pending' | 'active' | 'saved';
  createdAt: string;
  chatThreadId: string;
};

export type TeacherRequest = {
  id: string;
  teacherId: string;
  teacherName: string;
  school: string;
  district?: string;
  city?: string;
  gradeBands: GradeLevel[];
  subjects: Subject[];
  supportType: Array<SupportType | StudentSupportType>;
  teachingNeeds: TeachingNeed[];
  availability: AvailabilitySlot[];
  notes: string;
  savedByStudentIds?: string[];
  interestedStudentIds?: string[];
};

export type ResourceKind =
  | 'lesson plan'
  | 'worksheet'
  | 'slides'
  | 'activity'
  | 'assessment'
  | 'classroom management';

export type PublishedResource = {
  id: string;
  title: string;
  authorName: string;
  schoolOrDistrict: string;
  city?: string;
  subjectTags: Subject[];
  gradeBands: GradeLevel[];
  resourceType: ResourceKind;
  description: string;
  preview: string;
  body?: string;
  supportFocus: Array<TeachingNeed | SupportType>;
  teachingStyle?: TeachingStyle[];
  url: string;
  createdAt: string;
};

export type ExperienceBand = '0-2' | '3-5' | '6-10' | '10+';

export type MentorTeacher = {
  id: string;
  name: string;
  school: string;
  district: string;
  city: string;
  yearsExperience: number;
  experienceBand: ExperienceBand;
  subjects: Subject[];
  gradeBands: GradeLevel[];
  mentorshipTags: string[];
  mentorshipTopics: string[];
  bio: string;
  expertise: string[];
  availability: AvailabilitySlot[];
  teachingStyle: TeachingStyle[];
  supportFocus: Array<TeachingNeed | SupportType>;
  reliabilityScore: number;
  completedMentorships: number;
};

export type MockCallRoom = {
  id: string;
  title: string;
  agenda?: string;
  createdBy: string;
  createdAt: string;
  participants: string[];
};
