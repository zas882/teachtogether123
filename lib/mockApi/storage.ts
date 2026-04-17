import {
  ChatThread,
  MatchThread,
  MentorTeacher,
  MockCallRoom,
  PublishedResource,
  ResourceItem,
  StudentProfile,
  StudentUserProfile,
  SupportRequest,
  Team,
  TeacherRequest,
  TeacherProfile
} from '@/lib/types';
import {
  createSeedStudentMatches,
  createSeedStudentTeacherThreads,
  createSeedSupportRequests,
  createMentorPool,
  createPublishedResources,
  createSeedResources,
  createSeedTeamThreads,
  createStudentPool,
  createTeacherPool,
  createTeacherRequests,
  demoStudent,
  demoTeacher
} from './seed';

const NS = 'teachTogether.v3';

const keys = {
  seeded: `${NS}.seeded`,
  currentRole: `${NS}.currentRole`,
  teacherProfile: `${NS}.teacherProfile`,
  studentProfile: `${NS}.studentProfile`,
  teacherPool: `${NS}.teacherPool`,
  mentorPool: `${NS}.mentorPool`,
  studentPool: `${NS}.studentPool`,
  teacherRequests: `${NS}.teacherRequests`,
  team: `${NS}.team`,
  resources: `${NS}.resources`,
  publishedResources: `${NS}.publishedResources`,
  chatThreads: `${NS}.chatThreads`,
  matchThreads: `${NS}.matchThreads`,
  supportRequests: `${NS}.supportRequests`,
  callRooms: `${NS}.callRooms`,
  lastTab: `${NS}.lastTab`,
  lastToast: `${NS}.lastToast`
};

function canUseStorage() {
  return typeof window !== 'undefined';
}

function get<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function seedDemoData() {
  if (!canUseStorage()) return;
  const seeded = window.localStorage.getItem(keys.seeded);
  if (seeded) {
    const existingTeacherPool = get<TeacherProfile[]>(keys.teacherPool, []);
    if (existingTeacherPool.length < 50) set(keys.teacherPool, createTeacherPool());
    const existingStudentPool = get<StudentProfile[]>(keys.studentPool, []);
    if (existingStudentPool.length < 30 || existingStudentPool.some((student) => !student.supportTypes?.length)) {
      set(keys.studentPool, createStudentPool());
    }
    const existingTeacherRequests = get<TeacherRequest[]>(keys.teacherRequests, []);
    if (existingTeacherRequests.length < 20) set(keys.teacherRequests, createTeacherRequests());
    const existingMentors = get<MentorTeacher[]>(keys.mentorPool, []);
    if (existingMentors.length < 40 || existingMentors.some((mentor) => typeof mentor.reliabilityScore !== 'number')) {
      set(keys.mentorPool, createMentorPool());
    }
    const existingPublishedResources = get<PublishedResource[]>(keys.publishedResources, []);
    if (existingPublishedResources.length < 40 || existingPublishedResources.some((resource) => !resource.preview)) {
      set(keys.publishedResources, createPublishedResources());
    }
    const existingThreads = get<ChatThread[]>(keys.chatThreads, []);
    if (existingThreads.filter((thread) => thread.type === 'team').length < 3 || !existingThreads.some((thread) => thread.id === 'thread-student-match-1')) {
      set(keys.chatThreads, [
        ...createSeedTeamThreads(['Monica Rivera', 'Caleb Johnson', 'Rhea Patel']),
        ...createSeedStudentTeacherThreads()
      ]);
    }
    if (!window.localStorage.getItem(keys.studentProfile)) set(keys.studentProfile, demoStudent);
    if (!window.localStorage.getItem(keys.matchThreads)) set(keys.matchThreads, createSeedStudentMatches());
    const existingSupportRequests = get<SupportRequest[]>(keys.supportRequests, []);
    if (!existingSupportRequests.length) set(keys.supportRequests, createSeedSupportRequests());
    if (!window.localStorage.getItem(keys.callRooms)) set(keys.callRooms, []);
    return;
  }

  const teacherPool = createTeacherPool();
  const mentorPool = createMentorPool();
  const studentPool = createStudentPool();
  const teacherRequests = createTeacherRequests();

  set(keys.currentRole, 'teacher');
  set(keys.teacherProfile, demoTeacher);
  set(keys.studentProfile, demoStudent);
  set(keys.teacherPool, teacherPool);
  set(keys.mentorPool, mentorPool);
  set(keys.studentPool, studentPool);
  set(keys.teacherRequests, teacherRequests);

  const initialTeam: Team = {
    id: 'team-1',
    name: 'Team Longhorn',
    members: []
  };
  set(keys.team, initialTeam);
  set(keys.resources, createSeedResources());
  set(keys.publishedResources, createPublishedResources());
  set(keys.matchThreads, createSeedStudentMatches());
  set(keys.supportRequests, createSeedSupportRequests());
  set(keys.callRooms, []);
  set(keys.chatThreads, [
    ...createSeedTeamThreads(['Monica Rivera', 'Caleb Johnson', 'Rhea Patel']),
    ...createSeedStudentTeacherThreads()
  ]);
  window.localStorage.setItem(keys.seeded, 'true');
}

export function resetDemoData() {
  if (!canUseStorage()) return;
  Object.values(keys).forEach((key) => window.localStorage.removeItem(key));
  seedDemoData();
}

export function getTeacherProfile(): TeacherProfile {
  return get<TeacherProfile>(keys.teacherProfile, demoTeacher);
}

export function saveTeacherProfile(profile: TeacherProfile) {
  set(keys.teacherProfile, profile);
}

export function getTeacherPool(): TeacherProfile[] {
  return get<TeacherProfile[]>(keys.teacherPool, createTeacherPool());
}

export function getCurrentRole() {
  return get<'teacher' | 'student'>(keys.currentRole, 'teacher');
}

export function saveCurrentRole(role: 'teacher' | 'student') {
  set(keys.currentRole, role);
}

export function getStudentProfile(): StudentUserProfile {
  return get<StudentUserProfile>(keys.studentProfile, demoStudent);
}

export function saveStudentProfile(profile: StudentUserProfile) {
  set(keys.studentProfile, profile);
}

export function getStudentPool(): StudentProfile[] {
  return get<StudentProfile[]>(keys.studentPool, createStudentPool());
}

export function getTeacherRequests(): TeacherRequest[] {
  const requests = get<TeacherRequest[]>(keys.teacherRequests, createTeacherRequests());
  const currentTeacher = getTeacherProfile();
  return requests.map((request) =>
    request.teacherId === currentTeacher.id
      ? {
          ...request,
          teacherName: currentTeacher.fullName,
          school: currentTeacher.school,
          district: currentTeacher.district,
          city: currentTeacher.city,
          gradeBands: currentTeacher.gradeLevels,
          subjects: currentTeacher.subjects,
          supportType: [
            ...(currentTeacher.supportTypesNeeded ?? request.supportType.slice(0, 1)),
            ...request.supportType.filter((type) => !(currentTeacher.supportTypesNeeded ?? []).includes(type as never))
          ],
          teachingNeeds: currentTeacher.teachingNeeds,
          availability: currentTeacher.availability
        }
      : request
  );
}

export function saveTeacherRequests(requests: TeacherRequest[]) {
  set(keys.teacherRequests, requests);
}

export function getMentorPool(): MentorTeacher[] {
  return get<MentorTeacher[]>(keys.mentorPool, createMentorPool());
}

export function getTeam(): Team {
  return get<Team>(keys.team, { id: 'team-1', name: 'Team Longhorn', members: [] });
}

export function saveTeam(team: Team) {
  set(keys.team, team);
}

export function getResources(): ResourceItem[] {
  return get<ResourceItem[]>(keys.resources, []);
}

export function saveResources(items: ResourceItem[]) {
  set(keys.resources, items);
}

export function addResourceToTeamDrive(resource: PublishedResource, addedBy: string) {
  const current = getResources();
  const item: ResourceItem = {
    id: `res-${Math.random().toString(36).slice(2, 9)}`,
    type: 'link',
    title: resource.title,
    url: resource.url,
    addedBy,
    tags: [...resource.subjectTags, ...resource.gradeBands, resource.resourceType],
    subjectTags: resource.subjectTags,
    gradeBands: resource.gradeBands,
    resourceType: resource.resourceType,
    createdAt: new Date().toISOString()
  };
  const next = [item, ...current];
  saveResources(next);
  return item;
}

export function getPublishedResources(): PublishedResource[] {
  return get<PublishedResource[]>(keys.publishedResources, createPublishedResources());
}

export function getChatThreads(): ChatThread[] {
  return get<ChatThread[]>(keys.chatThreads, []);
}

export function saveChatThreads(threads: ChatThread[]) {
  set(keys.chatThreads, threads);
}

export function getMatchThreads(): MatchThread[] {
  return get<MatchThread[]>(keys.matchThreads, []);
}

export function saveMatchThreads(threads: MatchThread[]) {
  set(keys.matchThreads, threads);
}

export function getSupportRequests(): SupportRequest[] {
  return get<SupportRequest[]>(keys.supportRequests, []);
}

export function saveSupportRequests(requests: SupportRequest[]) {
  set(keys.supportRequests, requests);
}

export function getCallRooms(): MockCallRoom[] {
  return get<MockCallRoom[]>(keys.callRooms, []);
}

export function createCallRoom(payload: Omit<MockCallRoom, 'id' | 'createdAt'>): MockCallRoom {
  const room: MockCallRoom = {
    id: `room-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: new Date().toISOString(),
    ...payload
  };
  const rooms = getCallRooms();
  set(keys.callRooms, [room, ...rooms].slice(0, 20));
  return room;
}

export function saveLastTab(tab: string) {
  set(keys.lastTab, tab);
}

export function getLastTab(): string {
  return get<string>(keys.lastTab, 'team');
}

export function saveFlashToast(message: string) {
  set(keys.lastToast, message);
}

export function consumeFlashToast(): string | null {
  if (!canUseStorage()) return null;
  const message = get<string | null>(keys.lastToast, null);
  window.localStorage.removeItem(keys.lastToast);
  return message;
}
