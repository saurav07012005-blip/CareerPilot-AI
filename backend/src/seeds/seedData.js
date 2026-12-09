import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { User } from '../models/User.js';
import { CodingQuestion } from '../models/CodingQuestion.js';
import { AptitudeQuestion } from '../models/AptitudeQuestion.js';
import { InterviewQuestion } from '../models/InterviewQuestion.js';
import { Job } from '../models/Job.js';
import { LearningResource } from '../models/LearningResource.js';
import { PlatformSetting } from '../models/PlatformSetting.js';
import { INTERVIEW_QUESTIONS_BANK } from './banks/interviewQuestionsBank.js';
import { CODING_PROBLEMS_BANK } from './banks/codingProblemsBank.js';
import { APTITUDE_QUESTIONS_BANK } from './banks/aptitudeQuestionsBank.js';

const DEMO_JOB_SEEDS = [
  {
    title: 'Software Engineer Intern (Sample Demo)',
    company: 'Apex Cloud Labs (Demo Listing)',
    location: 'Bengaluru, India',
    remoteStatus: 'hybrid',
    description:
      'SAMPLE DEMO LISTING: Assist backend and full-stack engineers in building REST APIs with Node.js, Express, MongoDB, and React. Write unit tests, participate in code reviews, and optimize database queries.',
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Git'],
    preferredSkills: ['Docker', 'TypeScript', 'Vitest'],
    experienceLevel: 'Fresher / Final-Year Student',
    employmentType: 'internship',
    salaryRange: '₹35,000 - ₹45,000 / month (Demo Estimate)',
    applyUrl: '',
    source: 'platform-demo-seed',
    isDemo: true,
    status: 'active'
  },
  {
    title: 'Junior Full Stack Developer (Sample Demo)',
    company: 'Veridian FinTech (Demo Listing)',
    location: 'Pune, India',
    remoteStatus: 'onsite',
    description:
      'SAMPLE DEMO LISTING: Build responsive customer dashboards in React + Tailwind CSS and scalable API microservices with SQL/NoSQL persistence and JWT authentication.',
    requiredSkills: ['JavaScript', 'React', 'Tailwind CSS', 'Node.js', 'SQL', 'REST API'],
    preferredSkills: ['AWS', 'Redis', 'CI/CD'],
    experienceLevel: '0-1 Years',
    employmentType: 'full-time',
    salaryRange: '₹7 - ₹10 LPA (Demo Estimate)',
    applyUrl: '',
    source: 'platform-demo-seed',
    isDemo: true,
    status: 'active'
  },
  {
    title: 'Associate Data Analyst (Sample Demo)',
    company: 'QuantPulse Analytics (Demo Listing)',
    location: 'Remote (India)',
    remoteStatus: 'remote',
    description:
      'SAMPLE DEMO LISTING: Clean datasets, write analytical SQL queries, build Python/Pandas notebooks, and design interactive executive dashboards.',
    requiredSkills: ['SQL', 'Python', 'Pandas', 'Excel', 'Statistics', 'Data Visualization'],
    preferredSkills: ['Power BI', 'Tableau'],
    experienceLevel: 'Fresher / 0-1 Years',
    employmentType: 'full-time',
    salaryRange: '₹6 - ₹8.5 LPA (Demo Estimate)',
    applyUrl: '',
    source: 'platform-demo-seed',
    isDemo: true,
    status: 'active'
  }
];

const RESOURCE_SEEDS = [
  {
    title: 'MDN Web Docs — JavaScript & Web APIs',
    description: 'Authoritative reference for modern JavaScript ES6+, DOM, Fetch API, and Web Accessibility.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    category: 'Full Stack Development',
    topic: 'JavaScript',
    resourceType: 'documentation',
    difficulty: 'beginner'
  },
  {
    title: 'NeetCode & Blind 75 Patterns Overview',
    description: 'Structured study guide for arrays, sliding window, trees, graphs, and dynamic programming.',
    url: 'https://neetcode.io/practice',
    category: 'DSA & Coding',
    topic: 'Algorithms',
    resourceType: 'practice',
    difficulty: 'intermediate'
  },
  {
    title: 'MongoDB Indexing Best Practices',
    description: 'Official guide on compound indexes, ESR rule, and query performance optimization.',
    url: 'https://www.mongodb.com/docs/manual/indexes/',
    category: 'Backend & Databases',
    topic: 'MongoDB',
    resourceType: 'documentation',
    difficulty: 'intermediate'
  }
];

export async function seedCoreData({ quiet = false } = {}) {
  // 1. Ensure Admin Account (Provisioned via env/seed — NEVER via public registration)
  const adminEmail = env.adminSeedEmail.toLowerCase().trim();
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hash = await bcrypt.hash(env.adminSeedPassword, 12);
    admin = await User.create({
      name: 'CareerPilot Administrator',
      email: adminEmail,
      passwordHash: hash,
      role: 'admin',
      isActive: true,
      emailVerifiedAt: new Date(),
      college: 'Platform Administration',
      preferredRole: 'Platform Admin'
    });
    if (!quiet) logger.info('Seeded admin account', { email: adminEmail });
  }

  // 2. Ensure Demo Student Account for local development (non-production)
  if (env.nodeEnv !== 'production') {
    const demoEmail = 'student@careerpilot.local';
    const existingStudent = await User.findOne({ email: demoEmail });
    if (!existingStudent) {
      const hash = await bcrypt.hash('Student123!', 12);
      await User.create({
        name: 'Aarav Sharma (Demo Student)',
        email: demoEmail,
        passwordHash: hash,
        role: 'student',
        isActive: true,
        college: 'National Institute of Technology',
        degree: 'B.Tech',
        branch: 'Computer Science & Engineering',
        graduationYear: 2027,
        cgpa: 8.6,
        preferredRole: 'Full Stack Developer',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git', 'SQL'],
        location: 'Bengaluru, India'
      });
      if (!quiet) logger.info('Seeded demo student account', { email: demoEmail });
    }
  }

  // 3. Upsert Interview Question Bank (274 questions)
  if (INTERVIEW_QUESTIONS_BANK.length > 0) {
    await InterviewQuestion.bulkWrite(
      INTERVIEW_QUESTIONS_BANK.map((q) => ({
        updateOne: {
          filter: { questionCode: q.questionCode },
          update: { $set: q },
          upsert: true
        }
      })),
      { ordered: false }
    );
  }

  // 4. Upsert Coding Problems Bank (154 problems)
  if (CODING_PROBLEMS_BANK.length > 0) {
    await CodingQuestion.bulkWrite(
      CODING_PROBLEMS_BANK.map((cq) => ({
        updateOne: {
          filter: { slug: cq.slug },
          update: { $set: cq },
          upsert: true
        }
      })),
      { ordered: false }
    );
  }

  // 5. Upsert Aptitude Question Bank (336 questions)
  // Remove legacy un-coded sample rows if upgrading an existing database so only validated bank remains
  await AptitudeQuestion.deleteMany({ questionCode: { $in: ['', null] }, sourceLabel: 'Original Practice Content' });
  if (APTITUDE_QUESTIONS_BANK.length > 0) {
    await AptitudeQuestion.bulkWrite(
      APTITUDE_QUESTIONS_BANK.map((aq) => ({
        updateOne: {
          filter: { questionCode: aq.questionCode },
          update: { $set: aq },
          upsert: true
        }
      })),
      { ordered: false }
    );
  }

  // 6. Seed Demo Job Listings if empty
  const jobCount = await Job.countDocuments({});
  if (jobCount === 0) {
    await Job.insertMany(DEMO_JOB_SEEDS.map((j) => ({ ...j, createdBy: admin._id })));
  }

  // 7. Seed Learning Resources if empty
  const resCount = await LearningResource.countDocuments({});
  if (resCount === 0) {
    await LearningResource.insertMany(RESOURCE_SEEDS.map((r) => ({ ...r, createdBy: admin._id })));
  }

  // 8. Seed default PlatformSettings
  const defaults = [
    { key: 'enableAiFeatures', value: true, description: 'Enable Gemini AI capabilities when key is configured' },
    { key: 'enableJudge0Execution', value: true, description: 'Enable external Judge0 code execution when configured' },
    { key: 'enableExternalJobApi', value: false, description: 'Enable external job feed adapter when configured' },
    { key: 'enableSmtpEmails', value: true, description: 'Enable SMTP emails for verification, resets and opted-in reminders' }
  ];
  for (const s of defaults) {
    await PlatformSetting.updateOne({ key: s.key }, { $setOnInsert: s }, { upsert: true });
  }

  if (!quiet) {
    logger.info('Seeded question banks & platform defaults', {
      interviewQuestions: INTERVIEW_QUESTIONS_BANK.length,
      codingProblems: CODING_PROBLEMS_BANK.length,
      aptitudeQuestions: APTITUDE_QUESTIONS_BANK.length
    });
  }
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedData.js');
if (isDirectRun) {
  connectDatabase()
    .then(() => seedCoreData({ quiet: false }))
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
