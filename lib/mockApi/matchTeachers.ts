import { ExperienceBand, MentorTeacher, TeacherMatch, TeacherProfile } from '@/lib/types';

function overlap<T>(a: T[], b: T[]) {
  const set = new Set(a);
  return b.filter((x) => set.has(x));
}

function getExperienceBucket(years?: number): ExperienceBand | undefined {
  if (typeof years !== 'number') return undefined;
  if (years <= 2) return '0-2';
  if (years <= 5) return '3-5';
  if (years <= 10) return '6-10';
  return '10+';
}

function experienceComplementBonus(base: TeacherProfile, candidate: TeacherProfile) {
  const baseBucket = base.experienceBucket ?? getExperienceBucket(base.yearsExperience);
  const candidateBucket = candidate.experienceBucket ?? getExperienceBucket(candidate.yearsExperience);

  if (!baseBucket || !candidateBucket) return 0;
  if (baseBucket === '0-2' && (candidateBucket === '6-10' || candidateBucket === '10+')) return 10;
  if (baseBucket === '3-5' && candidateBucket === '10+') return 6;
  if ((baseBucket === '6-10' || baseBucket === '10+') && candidateBucket === '0-2') return 4;
  return 0;
}

export function scoreTeacherMatch(base: TeacherProfile, candidate: TeacherProfile): TeacherMatch {
  const gradeFit = overlap(base.gradeLevels, candidate.gradeLevels);
  const subjectFit = overlap(base.subjects, candidate.subjects);
  const needFit = overlap(base.teachingNeeds, candidate.teachingNeeds);
  const styleFit = overlap(base.teachingStyle, candidate.teachingStyle);
  const supportFit = overlap(base.supportTypesNeeded ?? [], candidate.supportTypesNeeded ?? []);
  const hasGradeAlignment = gradeFit.length > 0;

  const sameDistrictBonus = base.district && base.district === candidate.district ? 6 : 0;
  const sameCityBonus = !sameDistrictBonus && base.city && base.city === candidate.city ? 4 : 0;
  const experienceBonus = experienceComplementBonus(base, candidate);
  const gradePenalty = hasGradeAlignment ? 0 : 40;

  const score = Math.min(
    99,
    20 +
      gradeFit.length * 36 +
      subjectFit.length * 12 +
      needFit.length * 9 +
      styleFit.length * 5 +
      supportFit.length * 6 +
      sameDistrictBonus +
      sameCityBonus +
      experienceBonus -
      gradePenalty
  );

  const reasons = [
    gradeFit.length ? `same ${gradeFit.join(', ')} grade band` : 'limited grade-band overlap',
    subjectFit.length ? `similar ${subjectFit[0]} focus` : '',
    needFit.length ? `${needFit[0]} support` : '',
    experienceBonus ? 'strong mentorship complement' : ''
  ].filter(Boolean);

  const tags = [
    candidate.subjects[0],
    candidate.gradeLevels[0],
    candidate.mentorshipTags?.[0],
    candidate.teachingStyle[0]
  ].filter(Boolean) as string[];

  return {
    teacher: candidate,
    score,
    tags,
    explanation: reasons.length
      ? `${gradeFit.length ? 'Strong match' : 'Good match'}: ${reasons.slice(0, 3).join(', ')}`
      : 'General collaboration fit'
  };
}

export function rankTeacherMatches(base: TeacherProfile, pool: TeacherProfile[]): TeacherMatch[] {
  return pool
    .filter((teacher) => teacher.id !== base.id)
    .map((candidate) => scoreTeacherMatch(base, candidate))
    .sort((a, b) => b.score - a.score);
}

export function matchTeachers(base: TeacherProfile, pool: TeacherProfile[], topN = 4): TeacherMatch[] {
  return rankTeacherMatches(base, pool).slice(0, topN);
}

export type MentorMatch = {
  mentor: MentorTeacher;
  score: number;
  explanation: string;
  reasons: string[];
};

export function scoreMentorMatch(base: TeacherProfile, mentor: MentorTeacher): MentorMatch {
  const subjectFit = overlap(base.subjects, mentor.subjects);
  const gradeFit = overlap(base.gradeLevels, mentor.gradeBands);
  const mentorshipTopicFit = overlap(
    [...base.teachingNeeds, ...(base.mentorshipFocus ?? [])],
    [...mentor.mentorshipTopics, ...mentor.mentorshipTags, ...mentor.supportFocus]
  );
  const styleFit = overlap(base.teachingStyle, mentor.teachingStyle);
  const availabilityFit = overlap(base.availability, mentor.availability);

  const experienceScore = mentor.experienceBand === '10+' ? 16 : mentor.experienceBand === '6-10' ? 12 : 6;
  const reliabilityScore = Math.round((mentor.reliabilityScore - 80) / 2);
  const score = Math.min(
    99,
    28 +
      subjectFit.length * 16 +
      gradeFit.length * 14 +
      mentorshipTopicFit.length * 10 +
      styleFit.length * 5 +
      availabilityFit.length * 5 +
      experienceScore +
      reliabilityScore
  );

  const reasons = [
    subjectFit.length ? `same subject focus` : '',
    gradeFit.length ? `shared ${gradeFit.join(', ')} context` : '',
    mentorshipTopicFit.length ? `support for ${mentorshipTopicFit[0]}` : '',
    mentor.yearsExperience >= 10 ? `${mentor.yearsExperience}+ years experience` : `${mentor.yearsExperience} years experience`,
    availabilityFit.length ? `${availabilityFit.length} shared mentoring windows` : ''
  ].filter(Boolean);

  return {
    mentor,
    score,
    explanation: `${score}% match - ${reasons.slice(0, 3).join(', ')}`,
    reasons
  };
}
