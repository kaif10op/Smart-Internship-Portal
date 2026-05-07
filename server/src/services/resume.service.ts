/**
 * Resume Scoring Service
 * Analyzes resume text to produce a quality score (0-100)
 */

interface ScoreBreakdown {
  totalScore: number;
  sections: {
    contactInfo: number;
    education: number;
    experience: number;
    skills: number;
    projects: number;
    formatting: number;
  };
  suggestions: string[];
}

// Keywords indicating various resume sections
const SECTION_KEYWORDS = {
  contactInfo: ['email', 'phone', 'linkedin', 'github', 'address', 'portfolio'],
  education: ['education', 'university', 'college', 'degree', 'bachelor', 'master', 'gpa', 'cgpa', 'graduated'],
  experience: ['experience', 'internship', 'work', 'employed', 'role', 'position', 'company', 'organization'],
  skills: ['skills', 'technologies', 'proficient', 'expertise', 'tools', 'languages', 'frameworks'],
  projects: ['project', 'built', 'developed', 'created', 'implemented', 'designed', 'github.com'],
};

// Action verbs that indicate impactful descriptions
const ACTION_VERBS = [
  'developed', 'implemented', 'designed', 'built', 'created', 'managed',
  'led', 'improved', 'optimized', 'reduced', 'increased', 'automated',
  'deployed', 'integrated', 'architected', 'analyzed', 'collaborated',
  'mentored', 'researched', 'published', 'presented', 'achieved',
];

/**
 * Score a resume based on its text content
 */
export const scoreResume = (resumeText: string, requiredSkills: string[] = []): ScoreBreakdown => {
  const text = resumeText.toLowerCase();
  const words = text.split(/\s+/);
  const suggestions: string[] = [];

  // 1. Contact Info (15 points max)
  let contactScore = 0;
  const contactFound = SECTION_KEYWORDS.contactInfo.filter((k) => text.includes(k));
  contactScore = Math.min(15, (contactFound.length / 3) * 15);
  if (contactFound.length < 2) suggestions.push('Add more contact information (email, phone, LinkedIn)');

  // 2. Education (15 points max)
  let educationScore = 0;
  const educationFound = SECTION_KEYWORDS.education.filter((k) => text.includes(k));
  educationScore = Math.min(15, (educationFound.length / 3) * 15);
  if (educationFound.length < 2) suggestions.push('Include your education details (degree, university, GPA)');

  // 3. Experience (25 points max)
  let experienceScore = 0;
  const experienceFound = SECTION_KEYWORDS.experience.filter((k) => text.includes(k));
  const actionVerbCount = ACTION_VERBS.filter((v) => text.includes(v)).length;
  experienceScore = Math.min(25, (experienceFound.length / 3) * 12 + (actionVerbCount / 5) * 13);
  if (actionVerbCount < 3) suggestions.push('Use more action verbs to describe your experience');

  // 4. Skills (20 points max)
  let skillsScore = 0;
  const skillsSectionExists = SECTION_KEYWORDS.skills.some((k) => text.includes(k));
  if (skillsSectionExists) skillsScore += 5;

  // Check required skills match
  if (requiredSkills.length > 0) {
    const matchedSkills = requiredSkills.filter((s) => text.includes(s.toLowerCase()));
    const skillMatchRatio = matchedSkills.length / requiredSkills.length;
    skillsScore += skillMatchRatio * 15;
    if (skillMatchRatio < 0.5) {
      suggestions.push(`Add relevant skills: ${requiredSkills.slice(0, 3).join(', ')}`);
    }
  } else {
    skillsScore += words.length > 100 ? 15 : (words.length / 100) * 15;
  }
  skillsScore = Math.min(20, skillsScore);

  // 5. Projects (15 points max)
  let projectsScore = 0;
  const projectsFound = SECTION_KEYWORDS.projects.filter((k) => text.includes(k));
  projectsScore = Math.min(15, (projectsFound.length / 3) * 15);
  if (projectsFound.length < 2) suggestions.push('Add project descriptions with technical details');

  // 6. Formatting & Length (10 points max)
  let formattingScore = 0;
  const wordCount = words.length;
  if (wordCount >= 150 && wordCount <= 800) formattingScore += 5;
  else if (wordCount < 150) suggestions.push('Resume is too short. Add more details.');
  else suggestions.push('Resume is very long. Consider condensing.');

  // Check for quantifiable achievements
  const hasNumbers = /\d+%|\$\d+|\d+\+/.test(text);
  if (hasNumbers) formattingScore += 5;
  else suggestions.push('Include quantifiable achievements (e.g., "improved performance by 30%")');

  const totalScore = Math.round(
    contactScore + educationScore + experienceScore + skillsScore + projectsScore + formattingScore
  );

  return {
    totalScore: Math.min(100, totalScore),
    sections: {
      contactInfo: Math.round(contactScore),
      education: Math.round(educationScore),
      experience: Math.round(experienceScore),
      skills: Math.round(skillsScore),
      projects: Math.round(projectsScore),
      formatting: Math.round(formattingScore),
    },
    suggestions,
  };
};
