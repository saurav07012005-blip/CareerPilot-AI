/**
 * Configurable 100-point Deterministic ATS Compatibility Rubric (v1.0.0)
 * Weights mandated by CareerPilot AI PRD v1.0 & Addendum Section 7:
 * - Contact details: 5
 * - Summary/objective: 5
 * - Education: 10
 * - Skills: 15
 * - Projects: 15
 * - Experience/internships: 15
 * - Certifications: 5
 * - Achievements: 5
 * - Role keywords: 10
 * - Formatting/readability: 10
 * - Section completeness: 5
 * Total = 100
 */
export const ATS_RUBRIC_VERSION = '1.0.0';

export const ATS_WEIGHTS = {
  contactDetails: 5,
  summaryObjective: 5,
  education: 10,
  skills: 15,
  projects: 15,
  experienceInternships: 15,
  certifications: 5,
  achievements: 5,
  roleKeywords: 10,
  formattingReadability: 10,
  sectionCompleteness: 5
};

const ROLE_KEYWORD_BANK = {
  default: ['git', 'sql', 'api', 'data structures', 'algorithms', 'testing', 'problem solving', 'rest', 'agile', 'linux'],
  'software engineer': ['javascript', 'typescript', 'react', 'node', 'python', 'java', 'sql', 'git', 'rest', 'docker', 'data structures', 'algorithms', 'unit testing', 'ci/cd'],
  'full stack developer': ['react', 'node', 'express', 'mongodb', 'sql', 'html', 'css', 'tailwind', 'rest', 'jwt', 'git', 'docker'],
  'frontend developer': ['react', 'javascript', 'typescript', 'html', 'css', 'tailwind', 'vite', 'accessibility', 'responsive', 'redux', 'git'],
  'backend developer': ['node', 'express', 'java', 'python', 'mongodb', 'postgresql', 'rest', 'redis', 'docker', 'authentication', 'indexing'],
  'data analyst': ['sql', 'python', 'excel', 'tableau', 'power bi', 'pandas', 'statistics', 'visualization', 'etl', 'cleaning'],
  'ml engineer': ['python', 'pytorch', 'tensorflow', 'scikit-learn', 'pandas', 'numpy', 'nlp', 'deep learning', 'model evaluation', 'docker']
};

const ACTION_VERBS = [
  'built', 'developed', 'implemented', 'designed', 'engineered', 'architected', 'created',
  'optimized', 'reduced', 'improved', 'automated', 'deployed', 'integrated', 'tested',
  'led', 'collaborated', 'analyzed', 'maintained', 'launched', 'resolved'
];

function getRoleKeywords(targetRole = '') {
  const lower = targetRole.toLowerCase().trim();
  for (const [roleKey, keywords] of Object.entries(ROLE_KEYWORD_BANK)) {
    if (roleKey !== 'default' && lower.includes(roleKey)) {
      return keywords;
    }
  }
  return ROLE_KEYWORD_BANK.default;
}

function hasAnyHeading(lowerText, terms) {
  return terms.some((t) => new RegExp(`(^|\\n)\\s*${t}\\b`, 'i').test(lowerText) || lowerText.includes(t));
}

export function computeDeterministicATSScore({ text = '', targetRole = 'Software Engineer', isFresherMode = true, pageCountEstimate = 1 }) {
  const raw = String(text || '');
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Contact details (5)
  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw);
  const hasPhone = /(\+?\d[\d\s\-()]{7,15}\d)/.test(raw);
  const hasProfileLink = /(linkedin\.com|github\.com|portfolio|gitlab\.com)/i.test(raw);
  let contactScore = 0;
  if (hasEmail) contactScore += 2;
  if (hasPhone) contactScore += 1.5;
  if (hasProfileLink) contactScore += 1.5;
  contactScore = Math.min(ATS_WEIGHTS.contactDetails, Math.round(contactScore));

  // 2. Summary / objective (5)
  const hasSummaryHeading = hasAnyHeading(lower, ['summary', 'objective', 'profile', 'about me']);
  const summaryScore = hasSummaryHeading ? 5 : wordCount > 120 ? 2 : 0;

  // 3. Education (10)
  const hasEduHeading = hasAnyHeading(lower, ['education', 'academic', 'qualification']);
  const hasDegreeSignal = /(b\.tech|b\.e|bachelor|master|m\.tech|bca|mca|university|institute|college|cgpa|gpa|%)/i.test(raw);
  let educationScore = 0;
  if (hasEduHeading) educationScore += 5;
  if (hasDegreeSignal) educationScore += 5;

  // 4. Skills (15)
  const hasSkillsHeading = hasAnyHeading(lower, ['skills', 'technical skills', 'technologies', 'tech stack']);
  const techTokens = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'react', 'angular', 'vue',
    'node', 'express', 'mongodb', 'mysql', 'postgresql', 'sql', 'html', 'css', 'tailwind',
    'git', 'docker', 'aws', 'linux', 'rest', 'graphql', 'pandas', 'numpy', 'spring'
  ];
  const detectedSkills = techTokens.filter((tok) => lower.includes(tok));
  let skillsScore = 0;
  if (hasSkillsHeading) skillsScore += 5;
  skillsScore += Math.min(10, detectedSkills.length * 1.5);
  skillsScore = Math.min(ATS_WEIGHTS.skills, Math.round(skillsScore));

  // 5. Projects (15)
  const hasProjectsHeading = hasAnyHeading(lower, ['projects', 'academic projects', 'personal projects']);
  const actionHits = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, 'i').test(lower)).length;
  const hasMetrics = /\b\d+%|\b\d+\+|\b\d+ms\b|\b\d+x\b/i.test(raw);
  let projectsScore = 0;
  if (hasProjectsHeading) projectsScore += 6;
  projectsScore += Math.min(6, actionHits * 1.2);
  if (hasMetrics) projectsScore += 3;
  projectsScore = Math.min(ATS_WEIGHTS.projects, Math.round(projectsScore));

  // 6. Experience / internships (15) with Fresher-Fairness rule
  const hasExpHeading = hasAnyHeading(lower, ['experience', 'internship', 'work history', 'employment']);
  const hasInternshipSignal = /(intern|internship|trainee|apprentice|freelance|open source)/i.test(raw);
  let experienceScore = 0;
  let experienceApplicable = true;
  let experienceRationale = '';

  if (hasExpHeading || hasInternshipSignal) {
    experienceScore += hasExpHeading ? 7 : 4;
    experienceScore += hasInternshipSignal ? 5 : 4;
    if (actionHits >= 3) experienceScore += 3;
    experienceScore = Math.min(ATS_WEIGHTS.experienceInternships, experienceScore);
    experienceRationale = 'Experience or internship section detected with action-oriented descriptions.';
  } else if (isFresherMode) {
    experienceApplicable = false;
    // Do not penalize freshers with 0/15 when projects/skills substantiate readiness
    experienceScore = projectsScore >= 10 ? 11 : projectsScore >= 6 ? 9 : 7;
    experienceRationale =
      'Fresher fairness applied: formal work experience is not required for entry-level students; score reflects project/academic readiness instead of assigning 0/15.';
  } else {
    experienceScore = 0;
    experienceRationale = 'No formal work experience or internship section detected.';
  }

  // 7. Certifications (5)
  const hasCertHeading = hasAnyHeading(lower, ['certifications', 'certificates', 'licenses', 'courses']);
  const certificationsScore = hasCertHeading ? 5 : /(certified|coursera|udemy|nptel|aws certified|google)/i.test(raw) ? 3 : 0;

  // 8. Achievements (5)
  const hasAchHeading = hasAnyHeading(lower, ['achievements', 'awards', 'honors', 'accomplishments']);
  const hasAchSignal = /(winner|finalist|rank|hackathon|scholarship|dean|gold|merit|leetcode|codechef)/i.test(raw);
  const achievementsScore = hasAchHeading ? 5 : hasAchSignal ? 3 : 0;

  // 9. Role keywords (10)
  const expectedKeywords = getRoleKeywords(targetRole);
  const matchedKeywords = expectedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const missingKeywords = expectedKeywords.filter((kw) => !lower.includes(kw.toLowerCase()));
  const roleKeywordsScore = Math.min(
    ATS_WEIGHTS.roleKeywords,
    Math.round((matchedKeywords.length / Math.max(1, Math.min(8, expectedKeywords.length))) * ATS_WEIGHTS.roleKeywords)
  );

  // 10. Formatting / readability (10)
  let formattingScore = 0;
  if (wordCount >= 180 && wordCount <= 900) formattingScore += 4;
  else if (wordCount >= 80) formattingScore += 2;
  if (pageCountEstimate <= 2) formattingScore += 3;
  else formattingScore += 1;
  if (lines.length >= 12) formattingScore += 3;
  formattingScore = Math.min(ATS_WEIGHTS.formattingReadability, formattingScore);

  // 11. Section completeness (5)
  const coreSections = [
    { name: 'Contact Details', present: hasEmail && hasPhone },
    { name: 'Summary / Objective', present: hasSummaryHeading },
    { name: 'Education', present: hasEduHeading || hasDegreeSignal },
    { name: 'Skills', present: hasSkillsHeading || detectedSkills.length >= 3 },
    { name: 'Projects', present: hasProjectsHeading }
  ];
  const presentCount = coreSections.filter((s) => s.present).length;
  const missingSections = coreSections.filter((s) => !s.present).map((s) => s.name);
  const sectionCompletenessScore = Math.round((presentCount / coreSections.length) * ATS_WEIGHTS.sectionCompleteness);

  const breakdown = [
    {
      key: 'contactDetails',
      name: 'Contact Details',
      score: contactScore,
      maxScore: ATS_WEIGHTS.contactDetails,
      applicable: true,
      isDeterministic: true,
      rationale: `${hasEmail ? 'Email found' : 'Missing email'}; ${hasPhone ? 'phone found' : 'missing phone'}; ${hasProfileLink ? 'GitHub/LinkedIn/portfolio link found' : 'add LinkedIn/GitHub link'}.`
    },
    {
      key: 'summaryObjective',
      name: 'Summary / Objective',
      score: summaryScore,
      maxScore: ATS_WEIGHTS.summaryObjective,
      applicable: true,
      isDeterministic: true,
      rationale: hasSummaryHeading ? 'Summary or objective section detected.' : 'Add a concise 2-3 line role-targeted summary.'
    },
    {
      key: 'education',
      name: 'Education',
      score: educationScore,
      maxScore: ATS_WEIGHTS.education,
      applicable: true,
      isDeterministic: true,
      rationale: hasDegreeSignal ? 'Education credentials (degree/college/CGPA) detected.' : 'Include degree, institution, graduation year, and CGPA.'
    },
    {
      key: 'skills',
      name: 'Skills',
      score: skillsScore,
      maxScore: ATS_WEIGHTS.skills,
      applicable: true,
      isDeterministic: true,
      rationale: `Detected ${detectedSkills.length} recognized technical skills${hasSkillsHeading ? ' under a dedicated Skills heading' : ''}.`
    },
    {
      key: 'projects',
      name: 'Projects',
      score: projectsScore,
      maxScore: ATS_WEIGHTS.projects,
      applicable: true,
      isDeterministic: true,
      rationale: `${hasProjectsHeading ? 'Projects section present' : 'No explicit Projects heading'}; ${actionHits} action verbs and ${hasMetrics ? 'measurable metrics found' : 'no quantified impact metrics found'}.`
    },
    {
      key: 'experienceInternships',
      name: 'Experience / Internships',
      score: experienceScore,
      maxScore: ATS_WEIGHTS.experienceInternships,
      applicable: experienceApplicable,
      isDeterministic: true,
      rationale: experienceRationale
    },
    {
      key: 'certifications',
      name: 'Certifications',
      score: certificationsScore,
      maxScore: ATS_WEIGHTS.certifications,
      applicable: true,
      isDeterministic: true,
      rationale: certificationsScore > 0 ? 'Certifications or verified coursework detected.' : 'Optional: add relevant technical certifications if completed.'
    },
    {
      key: 'achievements',
      name: 'Achievements',
      score: achievementsScore,
      maxScore: ATS_WEIGHTS.achievements,
      applicable: true,
      isDeterministic: true,
      rationale: achievementsScore > 0 ? 'Achievements, awards, or competitive programming highlights detected.' : 'Optional: add hackathons, ranks, or academic awards if earned.'
    },
    {
      key: 'roleKeywords',
      name: 'Role Keywords',
      score: roleKeywordsScore,
      maxScore: ATS_WEIGHTS.roleKeywords,
      applicable: true,
      isDeterministic: true,
      rationale: `Matched ${matchedKeywords.length} key terms for "${targetRole || 'Software Engineer'}".`
    },
    {
      key: 'formattingReadability',
      name: 'Formatting & Readability',
      score: formattingScore,
      maxScore: ATS_WEIGHTS.formattingReadability,
      applicable: true,
      isDeterministic: true,
      rationale: `${wordCount} words across ~${pageCountEstimate} page(s). Ideal fresher resume length is 250-650 words on 1-2 pages.`
    },
    {
      key: 'sectionCompleteness',
      name: 'Section Completeness',
      score: sectionCompletenessScore,
      maxScore: ATS_WEIGHTS.sectionCompleteness,
      applicable: true,
      isDeterministic: true,
      rationale: `${presentCount} of ${coreSections.length} core resume sections detected.`
    }
  ];

  const deterministicTotal = Math.min(
    100,
    Math.round(breakdown.reduce((sum, item) => sum + item.score, 0))
  );

  return {
    rubricVersion: ATS_RUBRIC_VERSION,
    deterministicScore: deterministicTotal,
    scoringBreakdown: breakdown,
    missingSections,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 10),
    detectedSkills,
    stats: {
      wordCount,
      pageCountEstimate,
      actionVerbCount: actionHits,
      hasMetrics
    }
  };
}
