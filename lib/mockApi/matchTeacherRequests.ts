import { StudentUserProfile, TeacherRequest } from '@/lib/types';

export type TeacherRequestMatch = {
  request: TeacherRequest;
  score: number;
  explanation: string;
  reasons: string[];
  overlappingAvailability: string[];
};

function overlap<T>(source: T[], target: T[]) {
  const sourceSet = new Set(source);
  return target.filter((value) => sourceSet.has(value));
}

function textOverlap(source: string[], target: string[]) {
  const sourceSet = new Set(source.map((item) => item.toLowerCase()));
  return target.filter((value) => sourceSet.has(value.toLowerCase()));
}

export function scoreTeacherRequestMatch(student: StudentUserProfile, request: TeacherRequest): TeacherRequestMatch {
  const availability = overlap(student.availability, request.availability);
  const supportFit = textOverlap(student.supportTypes, request.supportType);
  const skillFit = textOverlap(student.skills, [...request.supportType, ...request.teachingNeeds]);
  const subjectFit = overlap(student.subjectStrengths, request.subjects);
  const gradeFit = overlap(student.gradeBandPreferences, request.gradeBands);
  const locationFit =
    student.preferredCities?.length && request.city ? student.preferredCities.includes(request.city) : student.city && request.city === student.city;

  const score = Math.min(
    99,
    20 +
      availability.length * 18 +
      supportFit.length * 16 +
      skillFit.length * 10 +
      subjectFit.length * 10 +
      gradeFit.length * 10 +
      (locationFit ? 6 : 0)
  );

  const reasons = [
    availability.length ? `${availability.length} shared support windows` : '',
    supportFit.length ? `${supportFit[0]} alignment` : '',
    skillFit.length ? `${skillFit[0]} skill fit` : '',
    subjectFit.length ? `${subjectFit[0]} overlap` : '',
    gradeFit.length ? `${gradeFit.join(', ')} grade fit` : '',
    locationFit && request.city ? `${request.city} preference match` : ''
  ].filter(Boolean);

  return {
    request,
    score,
    explanation:
      reasons.length >= 2 ? `${score}% match - ${reasons.slice(0, 2).join(' + ')}` : `${score}% match - strong support fit`,
    reasons,
    overlappingAvailability: availability
  };
}

export function rankTeacherRequests(student: StudentUserProfile, requests: TeacherRequest[]) {
  return requests.map((request) => scoreTeacherRequestMatch(student, request)).sort((a, b) => b.score - a.score);
}
