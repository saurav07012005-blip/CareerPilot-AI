import crypto from 'node:crypto';
import { z } from 'zod';
import { SkillAssessment } from '../models/SkillAssessment.js';
import { LearningRoadmap } from '../models/LearningRoadmap.js';
import { Notification } from '../models/Notification.js';
import { getAIProvider } from '../providers/aiProvider.js';
import '../providers/geminiProvider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

const ROLE_SKILL_FRAMEWORKS = {
  'software engineer': ['Data Structures & Algorithms', 'JavaScript / Java / Python', 'Git & Version Control', 'SQL & Relational Databases', 'REST APIs', 'Unit Testing', 'System Design Basics', 'Operating Systems & Networking'],
  'full stack developer': ['HTML & CSS / Tailwind', 'JavaScript & React', 'Node.js & Express', 'MongoDB / PostgreSQL', 'REST API Design', 'Authentication (JWT)', 'Git & CI/CD', 'Docker Basics'],
  'frontend developer': ['HTML5 & Semantic Markup', 'CSS3 & Tailwind CSS', 'JavaScript ES6+', 'React & State Management', 'Web Accessibility (a11y)', 'Performance Optimization', 'Testing (Vitest / RTL)', 'Git'],
  'backend developer': ['Node.js / Java / Python', 'Express / Spring Boot', 'Database Schema & Indexing', 'Authentication & Authorization', 'Caching (Redis)', 'API Validation & Error Handling', 'Docker', 'Logging & Observability'],
  'data analyst': ['SQL', 'Python (Pandas/NumPy)', 'Data Visualization (Tableau/Power BI)', 'Excel & Pivot Tables', 'Statistics & Probability', 'Data Cleaning & ETL', 'Storytelling with Data'],
  'ml engineer': ['Python', 'Linear Algebra & Probability', 'Scikit-Learn', 'PyTorch / TensorFlow', 'Feature Engineering', 'Model Evaluation & Validation', 'MLOps / FastAPI Deployment', 'SQL']
};

function getRoleSkills(targetRole = '') {
  const lower = targetRole.toLowerCase();
  for (const [key, list] of Object.entries(ROLE_SKILL_FRAMEWORKS)) {
    if (lower.includes(key)) return list;
  }
  return ROLE_SKILL_FRAMEWORKS['software engineer'];
}

const aiSkillGapSchema = z.object({
  additionalRequiredSkills: z.array(z.string()).max(6).default([]),
  gaps: z
    .array(
      z.object({
        skill: z.string(),
        priority: z.enum(['high', 'medium', 'low']).default('medium'),
        rationale: z.string(),
        estimatedHours: z.number().min(2).max(80).default(12)
      })
    )
    .max(10)
    .default([])
});

export async function createSkillAssessment(user, { targetRole, currentSkills }) {
  const effectiveRole = targetRole || user.preferredRole || 'Software Engineer';
  const effectiveCurrent = Array.isArray(currentSkills) && currentSkills.length > 0 ? currentSkills : user.skills || [];
  const lowerCurrent = effectiveCurrent.map((s) => s.toLowerCase().trim());

  let requiredSkills = getRoleSkills(effectiveRole);
  let source = 'curated';
  let providerMeta = { provider: 'curated-framework', model: '' };

  const strengths = [];
  let gaps = [];

  for (const req of requiredSkills) {
    const reqLower = req.toLowerCase();
    const matched = lowerCurrent.some((c) => reqLower.includes(c) || c.includes(reqLower.split(' ')[0]));
    if (matched) {
      strengths.push(req);
    } else {
      gaps.push({
        skill: req,
        priority: gaps.length < 3 ? 'high' : gaps.length < 6 ? 'medium' : 'low',
        rationale: `${req} is a core expectation for ${effectiveRole} interviews and projects.`,
        estimatedHours: gaps.length < 3 ? 16 : 10,
        category: 'role-core'
      });
    }
  }

  const aiProvider = getAIProvider();
  if (aiProvider && aiProvider.isConfigured()) {
    try {
      const aiRes = await aiProvider.generateStructured({
        systemPrompt: `Analyze skill gaps for a college student targeting "${effectiveRole}". Ground recommendations in the role requirements and missing skills. Return strict JSON.`,
        userPrompt: `Current skills: ${effectiveCurrent.join(', ') || 'None specified'}\nMissing framework skills: ${gaps.map((g) => g.skill).join(', ')}`,
        schema: aiSkillGapSchema,
        promptVersion: 'skill-gap-v1',
        schemaVersion: '1.0'
      });

      if (aiRes.data.gaps.length > 0) {
        gaps = aiRes.data.gaps.map((g) => ({ ...g, category: 'ai-prioritized' }));
      }
      if (aiRes.data.additionalRequiredSkills.length > 0) {
        requiredSkills = Array.from(new Set([...requiredSkills, ...aiRes.data.additionalRequiredSkills]));
      }
      source = 'curated+ai';
      providerMeta = { provider: aiRes.meta.provider, model: aiRes.meta.model };
    } catch {
      // Fall back cleanly to curated framework
    }
  }

  const readinessPercentage = Math.round((strengths.length / Math.max(1, requiredSkills.length)) * 100);
  const priorities = gaps.filter((g) => g.priority === 'high').map((g) => g.skill);

  const assessment = await SkillAssessment.create({
    userId: user._id,
    targetRole: effectiveRole,
    currentSkills: effectiveCurrent,
    requiredSkills,
    strengths,
    gaps,
    priorities,
    readinessPercentage,
    source,
    providerMeta
  });

  return assessment.toObject();
}

export async function listSkillAssessments(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const [items, total] = await Promise.all([
    SkillAssessment.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    SkillAssessment.countDocuments({ userId })
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

function buildPhasesFromGaps(targetRole, gaps) {
  const high = gaps.filter((g) => g.priority === 'high');
  const medium = gaps.filter((g) => g.priority === 'medium');
  const low = gaps.filter((g) => g.priority === 'low');

  const toTask = (gap) => ({
    taskId: crypto.randomUUID(),
    title: `Master ${gap.skill}`,
    description: gap.rationale,
    skillTag: gap.skill,
    estimatedHours: gap.estimatedHours || 10,
    resources: [
      { title: `${gap.skill} — Official Docs & Practice`, url: 'https://developer.mozilla.org', type: 'documentation' }
    ],
    completed: false,
    completedAt: null
  });

  const phases = [
    {
      phaseNumber: 1,
      title: 'Foundation & High-Priority Gaps',
      goal: `Close core technical prerequisites for ${targetRole}`,
      estimatedWeeks: 2,
      tasks: (high.length ? high : [{ skill: `${targetRole} Core Fundamentals`, rationale: 'Build core concepts and solve foundational problems.', estimatedHours: 12 }]).map(toTask)
    },
    {
      phaseNumber: 2,
      title: 'Applied Projects & Core Stack',
      goal: 'Build demonstrable portfolio projects and practice technical implementation',
      estimatedWeeks: 3,
      tasks: (medium.length ? medium : [{ skill: 'End-to-End Project Implementation', rationale: 'Build and deploy a full-featured project with tests.', estimatedHours: 16 }]).map(toTask)
    },
    {
      phaseNumber: 3,
      title: 'Interview Readiness & Polishing',
      goal: 'Complete mock interviews, timed aptitude drills, and resume alignment',
      estimatedWeeks: 2,
      tasks: [
        ...low.map(toTask),
        {
          taskId: crypto.randomUUID(),
          title: `Complete 2 ${targetRole} Mock Interviews`,
          description: 'Practice explaining trade-offs and project architecture aloud.',
          skillTag: 'Interviewing',
          estimatedHours: 4,
          resources: [],
          completed: false,
          completedAt: null
        }
      ]
    }
  ];

  return phases;
}

function recalculateCompletion(phases) {
  const allTasks = phases.flatMap((p) => p.tasks || []);
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.completed).length;
  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  return { completedTasks, totalTasks, percentage };
}

export async function generateOrRegenerateRoadmap(user, { assessmentId, targetRole, existingRoadmapId }) {
  let assessment = null;
  if (assessmentId) {
    assessment = await SkillAssessment.findOne({ _id: assessmentId, userId: user._id }).lean();
  }
  if (!assessment) {
    assessment = await createSkillAssessment(user, { targetRole });
  }

  const newPhases = buildPhasesFromGaps(assessment.targetRole, assessment.gaps || []);

  // ROAD-03: Preserve completed work when regenerating
  if (existingRoadmapId) {
    const existing = await LearningRoadmap.findOne({ _id: existingRoadmapId, userId: user._id });
    if (!existing) throw Errors.notFound('Existing roadmap not found');

    const completedTitles = new Set(
      existing.phases.flatMap((p) => p.tasks).filter((t) => t.completed).map((t) => t.title.toLowerCase())
    );
    const preservedCompletedTasks = existing.phases.flatMap((p) => p.tasks).filter((t) => t.completed);

    for (const phase of newPhases) {
      phase.tasks = phase.tasks.map((t) => {
        if (completedTitles.has(t.title.toLowerCase())) {
          return { ...t, completed: true, completedAt: new Date() };
        }
        return t;
      });
    }

    // Also preserve any completed tasks that were removed in the new plan
    const newTitleSet = new Set(newPhases.flatMap((p) => p.tasks).map((t) => t.title.toLowerCase()));
    const extraCompleted = preservedCompletedTasks.filter((t) => !newTitleSet.has(t.title.toLowerCase()));
    if (extraCompleted.length > 0) {
      newPhases[0].tasks.unshift(...extraCompleted);
    }

    existing.targetRole = assessment.targetRole;
    existing.assessmentId = assessment._id;
    existing.phases = newPhases;
    existing.completion = recalculateCompletion(newPhases);
    existing.generatedAt = new Date();
    await existing.save();
    return existing.toObject();
  }

  const completion = recalculateCompletion(newPhases);
  const roadmap = await LearningRoadmap.create({
    userId: user._id,
    assessmentId: assessment._id,
    targetRole: assessment.targetRole,
    phases: newPhases,
    completion,
    source: assessment.source
  });

  return roadmap.toObject();
}

export async function listRoadmaps(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const [items, total] = await Promise.all([
    LearningRoadmap.find({ userId }).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    LearningRoadmap.countDocuments({ userId })
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function toggleRoadmapTask(userId, roadmapId, taskId, completed) {
  const roadmap = await LearningRoadmap.findOne({ _id: roadmapId, userId });
  if (!roadmap) throw Errors.notFound('Learning roadmap not found');

  let foundTask = null;
  for (const phase of roadmap.phases) {
    const task = phase.tasks.find((t) => t.taskId === taskId);
    if (task) {
      task.completed = Boolean(completed);
      task.completedAt = task.completed ? new Date() : null;
      foundTask = task;
      break;
    }
  }

  if (!foundTask) throw Errors.notFound('Task not found in this roadmap');

  roadmap.completion = recalculateCompletion(roadmap.phases);
  await roadmap.save();

  if (roadmap.completion.percentage === 100) {
    await Notification.create({
      userId,
      type: 'goal_completed',
      title: `Roadmap Completed: ${roadmap.targetRole}`,
      body: 'Congratulations! You completed 100% of your planned learning roadmap tasks.',
      relatedEntity: { entityType: 'LearningRoadmap', entityId: String(roadmap._id) }
    });
  }

  return roadmap.toObject();
}
