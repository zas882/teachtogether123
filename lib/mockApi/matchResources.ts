import { PublishedResource, TeacherProfile } from '@/lib/types';

export type ResourceMatch = {
  resource: PublishedResource;
  score: number;
  explanation: string;
  reasons: string[];
};

function overlap<T>(a: T[], b: T[]) {
  const set = new Set(a);
  return b.filter((value) => set.has(value));
}

export function scoreResourceMatch(teacher: TeacherProfile, resource: PublishedResource): ResourceMatch {
  const subjectFit = overlap(teacher.subjects, resource.subjectTags);
  const gradeFit = overlap(teacher.gradeLevels, resource.gradeBands);
  const needFit = overlap(teacher.teachingNeeds, resource.supportFocus);
  const supportTypeFit = overlap(teacher.supportTypesNeeded ?? [], resource.supportFocus);
  const styleFit = overlap(teacher.teachingStyle, resource.teachingStyle ?? []);

  const score = Math.min(
    99,
    22 + subjectFit.length * 18 + gradeFit.length * 16 + needFit.length * 10 + supportTypeFit.length * 10 + styleFit.length * 5
  );

  const reasons = [
    gradeFit.length ? `${gradeFit.join(', ')} ${subjectFit.length ? subjectFit[0] : ''}`.trim() : '',
    needFit.length ? `${needFit[0]} support` : '',
    supportTypeFit.length ? `${supportTypeFit[0]}` : ''
  ].filter(Boolean);

  return {
    resource,
    score,
    explanation: reasons.length
      ? `Strong fit for ${reasons.slice(0, 2).join(' and ')}`
      : 'Useful for your classroom context',
    reasons
  };
}

export function rankResourceMatches(teacher: TeacherProfile, resources: PublishedResource[]): ResourceMatch[] {
  return resources.map((resource) => scoreResourceMatch(teacher, resource)).sort((a, b) => b.score - a.score);
}
