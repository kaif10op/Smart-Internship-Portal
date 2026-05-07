import { IUser } from '../models/User';
import { IInternship } from '../models/Internship';

/**
 * Skill Matching Algorithm
 * Uses Jaccard similarity + weighted scoring to match students with internships
 */

// Normalize a skill string for comparison
const normalizeSkill = (skill: string): string => {
  return skill.toLowerCase().trim().replace(/[^a-z0-9+#.]/g, '');
};

// Calculate Jaccard similarity between two sets
const jaccardSimilarity = (setA: Set<string>, setB: Set<string>): number => {
  if (setA.size === 0 && setB.size === 0) return 0;
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return intersection.size / union.size;
};

// High-demand skills get a bonus weight
const SKILL_WEIGHTS: Record<string, number> = {
  'react': 1.3, 'python': 1.3, 'javascript': 1.2, 'typescript': 1.3,
  'nodejs': 1.2, 'java': 1.2, 'sql': 1.1, 'aws': 1.3,
  'docker': 1.2, 'kubernetes': 1.3, 'machinelearning': 1.4,
  'tensorflow': 1.3, 'pytorch': 1.3, 'golang': 1.2,
  'rust': 1.2, 'nextjs': 1.2, 'mongodb': 1.1, 'postgresql': 1.1,
};

/**
 * Calculate match score between a student and an internship
 * @returns score 0-100
 */
export const calculateMatchScore = (
  studentSkills: string[],
  internshipSkills: string[]
): number => {
  if (!studentSkills.length || !internshipSkills.length) return 0;

  const normalizedStudent = studentSkills.map(normalizeSkill);
  const normalizedInternship = internshipSkills.map(normalizeSkill);

  const studentSet = new Set(normalizedStudent);
  const internshipSet = new Set(normalizedInternship);

  // Base Jaccard similarity (0-1)
  const baseSimilarity = jaccardSimilarity(studentSet, internshipSet);

  // Weighted match: how many required skills does the student have?
  let weightedMatch = 0;
  let totalWeight = 0;

  for (const skill of normalizedInternship) {
    const weight = SKILL_WEIGHTS[skill] || 1.0;
    totalWeight += weight;
    if (studentSet.has(skill)) {
      weightedMatch += weight;
    }
  }

  const weightedScore = totalWeight > 0 ? weightedMatch / totalWeight : 0;

  // Combine: 40% Jaccard + 60% weighted coverage
  const combinedScore = (baseSimilarity * 0.4 + weightedScore * 0.6) * 100;

  return Math.round(Math.min(100, combinedScore));
};

/**
 * Get recommended internships for a student, sorted by match score
 */
export const getRecommendations = (
  student: IUser,
  internships: IInternship[],
  limit: number = 10
): Array<{ internship: IInternship; matchScore: number }> => {
  const studentSkills = student.studentProfile?.skills || [];

  const scored = internships.map((internship) => ({
    internship,
    matchScore: calculateMatchScore(studentSkills, internship.skills),
  }));

  // Sort by match score descending
  scored.sort((a, b) => b.matchScore - a.matchScore);

  return scored.slice(0, limit);
};
