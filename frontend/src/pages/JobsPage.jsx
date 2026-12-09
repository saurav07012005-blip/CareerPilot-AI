import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, ExternalLink, MapPin, PlusCircle, Search } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, EmptyState, SkeletonCard, StatusBanner } from '../components/UI.jsx';

export function JobsPage() {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [providerStatus, setProviderStatus] = useState(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [employmentType, setEmploymentType] = useState('');
  const [remoteStatus, setRemoteStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search) qs.set('search', search);
      if (employmentType) qs.set('employmentType', employmentType);
      if (remoteStatus) qs.set('remoteStatus', remoteStatus);
      const res = await api.get(`/jobs?${qs.toString()}`);
      setJobs(res.data.items || []);
      setProviderStatus(res.data.providerStatus);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [employmentType, remoteStatus]);

  const handleTrackJob = async (job) => {
    setMsg('');
    try {
      await api.post('/applications', {
        jobId: job._id,
        company: job.company,
        role: job.title,
        status: 'Interested',
        applyUrl: job.applyUrl || '',
        salary: job.salaryRange || ''
      });
      setMsg(`Added "${job.title}" to your Application Tracker.`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Job Recommendations & Listings</h1>
          <p className="text-sm text-slate-400">
            Admin-curated and sample listings with explainable profile skill matching.
          </p>
        </div>
        {providerStatus && (
          <Badge tone={providerStatus.configured ? 'emerald' : 'slate'}>
            External Feed: {providerStatus.configured ? providerStatus.provider : 'Not Configured (Admin-Curated Baseline)'}
          </Badge>
        )}
      </div>

      {msg && <StatusBanner type="success" message={msg} />}
      {error && <StatusBanner type="error" message={error} />}

      <div className="cp-card p-4 grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2 flex gap-2">
          <input
            className="cp-input"
            placeholder="Search title, company, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" onClick={fetchJobs} className="cp-btn-primary text-xs shrink-0">
            <Search className="h-4 w-4" /> Search
          </button>
        </div>
        <select className="cp-input" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
          <option value="">All Employment Types</option>
          <option value="full-time">Full-time</option>
          <option value="internship">Internship</option>
          <option value="part-time">Part-time</option>
        </select>
        <select className="cp-input" value={remoteStatus} onChange={(e) => setRemoteStatus(e.target.value)}>
          <option value="">All Work Modes</option>
          <option value="onsite">Onsite</option>
          <option value="hybrid">Hybrid</option>
          <option value="remote">Remote</option>
        </select>
      </div>

      {loading ? (
        <SkeletonCard lines={4} />
      ) : jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No matching listings found" description="Adjust your search filters or check back when administrators add new roles." />
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job._id} className="cp-card p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display text-lg font-bold text-white">{job.title}</h2>
                    {job.isDemo && <Badge tone="amber">Sample Demo Listing</Badge>}
                    <Badge tone="blue">{job.employmentType}</Badge>
                    <Badge tone="slate">{job.remoteStatus}</Badge>
                  </div>
                  <p className="text-sm text-indigo-300 font-medium">{job.company}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                    <MapPin className="h-3.5 w-3.5" /> {job.location} • {job.experienceLevel} • {job.salaryRange}
                  </p>
                </div>
                {job.matchSummary?.matchScore !== null && (
                  <div className="text-right shrink-0">
                    <Badge tone="emerald">{job.matchSummary.matchScore}% Profile Fit</Badge>
                    <p className="text-[11px] text-slate-400 mt-1">{job.matchSummary.explanation}</p>
                  </div>
                )}
              </div>

              <p className="text-sm text-slate-300">{job.description}</p>

              <div className="flex flex-wrap gap-1.5">
                {(job.requiredSkills || []).map((s) => (
                  <Badge key={s} tone={job.matchSummary?.matchedSkills?.includes(s.toLowerCase()) ? 'emerald' : 'slate'}>
                    {s}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                <span>Source: {job.source} • Posted {new Date(job.postedAt).toLocaleDateString()}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleTrackJob(job)} className="cp-btn-secondary py-1.5 px-3 text-xs">
                    <PlusCircle className="h-3.5 w-3.5" /> Save to Tracker
                  </button>
                  {job.applyUrl && (
                    <a href={job.applyUrl} target="_blank" rel="noreferrer" className="cp-btn-primary py-1.5 px-3 text-xs">
                      Apply Link <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
