import { StudentMatch, StudentProfile, TeacherProfile } from '@/lib/types';

function overlap<T>(source: T[], target: T[]) {
  const sourceSet = new Set(source);
  return target.filter((value) => sourceSet.has(value));
}

function normalize(value: string) {
  return value.toLowerCase();
}

function textOverlap(source: string[], target: string[]) {
  const sourceSet = new Set(source.map(normalize));
  return target.filter((value) => sourceSet.has(normalize(value)));
}

export function scoreStudentMatch(teacher: TeacherProfile, student: StudentProfile): StudentMatch {
  const availability = overlap(teacher.availability, student.availability);
  const supportTypes = textOverlap(teacher.supportTypesNeeded ?? [], student.supportTypes);
  const subjectFit = overlap(teacher.subjects, student.subjectStrengths);
  const gradeFit = overlap(teacher.gradeLevels, student.gradeBandPreferences);
  const sameCity = teacher.city && student.city && teacher.city === student.city;

  const availabilityScore = availability.length * 18;
  const supportScore = supportTypes.length * 18;
  const subjectScore = subjectFit.length * 10;
  const gradeScore = gradeFit.length * 10;
  const skillsScore = textOverlap(teacher.teachingNeeds, [...student.skills, ...student.interests]).length * 7;
  const locationBonus = sameCity ? 6 : student.tags.includes('nearby') ? 3 : 0;

  const score = Math.min(99, 18 + availabilityScore + supportScore + subjectScore + gradeScore + skillsScore + locationBonus);

  const reasons = [
    availability.length ? `${availability.length} shared support window${availability.length > 1 ? 's' : ''}` : '',
    supportTypes.length ? `${supportTypes.join(' + ')} fit` : '',
    subjectFit.length ? `${subjectFit[0]} experience` : '',
    gradeFit.length ? `${gradeFit.join(', ')} grade familiarity` : '',
    sameCity ? `${student.city} placement` : ''
  ].filter(Boolean);

  const explanation =
    reasons.length >= 2
      ? `Strong match: ${reasons.slice(0, 2).join(' + ')}`
      : reasons.length === 1
        ? `Good fit for ${reasons[0]}`
        : 'Promising support match based on profile fit';

  return {
    student,
    score,
    explanation,
    reasons,
    overlappingAvailability: availability
  };
}

export function matchStudents(teacher: TeacherProfile, students: StudentProfile[]): StudentMatch[] {
  return students.map((student) => scoreStudentMatch(teacher, student)).sort((a, b) => b.score - a.score);
}
