import { Job } from '../models/Job.js';
import { fetchExternalJobs, getJobApiStatus } from '../providers/jobApiProvider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { escapeRegex } from '../utils/sanitize.js';

function calculateExplainableJobMatch(job, userSkills = [], preferredRole = '') {
  const normalizedUserSkills = userSkills.map((s) => s.toLowerCase().trim()).filter(Boolean);
  const reqSkills = (job.requiredSkills || []).map((s) => s.toLowerCase().trim()).filter(Boolean);

  if (reqSkills.length === 0) {
    return {
      matchScore: null,
      matchedSkills: [],
      missingSkills: [],
      explanation: 'No structured required skills listed for automatic calculation.'
    };
  }

  const matched = reqSkills.filter((rs) =>
    normalizedUserSkills.some((us) => us.includes(rs) || rs.includes(us))
  );
  const missing = reqSkills.filter((rs) => !matched.includes(rs));
  let score = Math.round((matched.length / reqSkills.length) * 85);

  if (preferredRole && job.title.toLowerCase().includes(preferredRole.toLowerCase())) {
    score = Math.min(100, score + 15);
  }

  return {
    matchScore: score,
    matchedSkills: matched,
    missingSkills: missing,
    explanation: `Matched ${matched.length} of ${reqSkills.length} listed skills against your profile.`
  };
}

export async function listJobs(user, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { status: 'active' };

  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: rx }, { company: rx }, { requiredSkills: rx }, { description: rx }];
  }
  if (query.location) {
    filter.location = new RegExp(escapeRegex(query.location.trim()), 'i');
  }
  if (query.employmentType) {
    filter.employmentType = query.employmentType;
  }
  if (query.remoteStatus) {
    filter.remoteStatus = query.remoteStatus;
  }
  if (query.skill) {
    filter.requiredSkills = new RegExp(escapeRegex(query.skill.trim()), 'i');
  }

  const [items, total] = await Promise.all([
    Job.find(filter).sort({ postedAt: -1 }).skip(skip).limit(limit).lean(),
    Job.countDocuments(filter)
  ]);

  const userSkills = user?.skills || [];
  const preferredRole = user?.preferredRole || '';

  const enriched = items.map((job) => ({
    ...job,
    matchSummary: calculateExplainableJobMatch(job, userSkills, preferredRole)
  }));

  let external = { configured: false, jobs: [] };
  if (query.includeExternal === 'true') {
    external = await fetchExternalJobs({
      query: query.search || preferredRole || 'software engineer',
      location: query.location || 'India',
      limit: 5
    });
  }

  return {
    items: enriched,
    external,
    providerStatus: getJobApiStatus(),
    meta: buildPaginationMeta({ page, limit, total })
  };
}

export async function getJobById(user, jobId) {
  const job = await Job.findById(jobId).lean();
  if (!job) throw Errors.notFound('Job listing not found');
  return {
    ...job,
    matchSummary: calculateExplainableJobMatch(job, user?.skills || [], user?.preferredRole || '')
  };
}
