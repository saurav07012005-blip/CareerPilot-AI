import { env, isJobApiConfigured } from '../config/env.js';
import { logger } from '../config/logger.js';

export function getJobApiStatus() {
  return {
    configured: isJobApiConfigured(),
    provider: isJobApiConfigured() ? env.jobApiProvider : 'admin-curated-only'
  };
}

/**
 * Fetches live job listings ONLY when an approved external job API is configured.
 * Never fabricates live vacancies.
 */
export async function fetchExternalJobs({ query = 'software engineer', location = 'India', limit = 10 } = {}) {
  if (!isJobApiConfigured()) {
    return {
      configured: false,
      jobs: [],
      message: 'External live job API is not configured. Showing platform listings.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const url = new URL(env.jobApiUrl);
    if (query) url.searchParams.set('search', query);
    if (location) url.searchParams.set('location', location);
    url.searchParams.set('limit', String(limit));
    if (env.jobApiKey) url.searchParams.set('app_key', env.jobApiKey);
    if (env.jobApiAppId) url.searchParams.set('app_id', env.jobApiAppId);

    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) {
      return {
        configured: true,
        jobs: [],
        error: `External job API returned HTTP ${res.status}`
      };
    }

    const payload = await res.json();
    const rawItems = Array.isArray(payload.jobs)
      ? payload.jobs
      : Array.isArray(payload.results)
      ? payload.results
      : [];

    const jobs = rawItems.slice(0, limit).map((item, idx) => ({
      externalId: String(item.id || idx),
      title: String(item.title || 'Software Role'),
      company: String(item.company?.display_name || item.company_name || item.company || 'Employer'),
      location: String(item.location?.display_name || item.candidate_required_location || item.location || location),
      remoteStatus: String(item.location || '').toLowerCase().includes('remote') ? 'remote' : 'onsite',
      description: String(item.description || '').replace(/<[^>]*>/g, ' ').slice(0, 4000),
      requiredSkills: Array.isArray(item.tags) ? item.tags.slice(0, 10) : [],
      employmentType: 'full-time',
      salaryRange: item.salary || 'Not disclosed',
      applyUrl: item.url || item.redirect_url || '',
      source: env.jobApiProvider,
      isDemo: false,
      postedAt: item.publication_date || item.created || new Date().toISOString()
    }));

    return {
      configured: true,
      jobs
    };
  } catch (err) {
    logger.warn('External job API fetch failed', { error: err.message });
    return {
      configured: true,
      jobs: [],
      error: err.message
    };
  } finally {
    clearTimeout(timer);
  }
}
