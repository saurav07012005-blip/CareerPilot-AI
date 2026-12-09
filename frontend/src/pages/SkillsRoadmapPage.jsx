import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Badge, EmptyState, StatusBanner } from '../components/UI.jsx';

export function SkillsRoadmapPage() {
  const { user } = useAuth();
  const [targetRole, setTargetRole] = useState(user?.preferredRole || 'Full Stack Developer');
  const [skillsText, setSkillsText] = useState((user?.skills || []).join(', '));
  const [assessment, setAssessment] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/skills/assessments?limit=1'), api.get('/roadmaps?limit=1')])
      .then(([aRes, rRes]) => {
        if (aRes.data?.length) setAssessment(aRes.data[0]);
        if (rRes.data?.length) setRoadmap(rRes.data[0]);
      })
      .catch(() => {});
  }, []);

  const handleAnalyzeAndGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const currentSkills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
      const aRes = await api.post('/skills/assessments', { targetRole, currentSkills });
      const createdAssess = aRes.data.assessment;
      setAssessment(createdAssess);

      const rRes = await api.post('/roadmaps', {
        assessmentId: createdAssess._id,
        targetRole,
        existingRoadmapId: roadmap?._id
      });
      setRoadmap(rRes.data.roadmap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId, currentCompleted) => {
    if (!roadmap) return;
    try {
      const res = await api.patch(`/roadmaps/${roadmap._id}/tasks/${taskId}`, {
        completed: !currentCompleted
      });
      setRoadmap(res.data.roadmap);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Skill Gap Analysis & Learning Roadmap</h1>
        <p className="text-sm text-slate-400">
          Compare your current skills with role benchmarks and track a phased learning plan. Regenerating preserves completed tasks.
        </p>
      </div>

      {error && <StatusBanner type="error" message={error} />}

      <form onSubmit={handleAnalyzeAndGenerate} className="cp-card p-6 grid gap-4 sm:grid-cols-3 items-end">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Target Role</label>
          <input className="cp-input" required value={targetRole} onChange={(e) => setTargetRole(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Current Skills (comma-separated)</label>
          <input className="cp-input" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="cp-btn-primary">
          {roadmap ? <><RefreshCw className="h-4 w-4" /> Recalculate & Preserve Progress</> : <><Sparkles className="h-4 w-4" /> Assess & Build Roadmap</>}
        </button>
      </form>

      {assessment && (
        <div className="cp-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Skill Readiness: {assessment.targetRole}</h2>
              <p className="text-xs text-slate-400">Source: {assessment.source}</p>
            </div>
            <Badge tone="indigo">{assessment.readinessPercentage}% Role Skill Match</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase text-emerald-400">Strengths</p>
              <div className="flex flex-wrap gap-1.5">
                {assessment.strengths.length ? assessment.strengths.map((s) => <Badge key={s} tone="emerald">{s}</Badge>) : <span className="text-xs text-slate-500">None matched yet</span>}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase text-amber-400">Prioritized Skill Gaps</p>
              <div className="space-y-2">
                {assessment.gaps.map((g, i) => (
                  <div key={i} className="text-xs border-b border-slate-800/70 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{g.skill}</span>
                      <Badge tone={g.priority === 'high' ? 'rose' : g.priority === 'medium' ? 'amber' : 'slate'}>
                        {g.priority} • ~{g.estimatedHours}h
                      </Badge>
                    </div>
                    <p className="text-slate-400 mt-0.5">{g.rationale}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {roadmap ? (
        <div className="space-y-4">
          <div className="cp-card p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Phased Learning Roadmap</h2>
              <p className="text-xs text-slate-400">
                Completed {roadmap.completion?.completedTasks || 0} of {roadmap.completion?.totalTasks || 0} tasks
              </p>
            </div>
            <Badge tone="emerald">{roadmap.completion?.percentage || 0}% Complete</Badge>
          </div>

          {roadmap.phases.map((phase) => (
            <div key={phase.phaseNumber} className="cp-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-indigo-300">
                  Phase {phase.phaseNumber}: {phase.title}
                </h3>
                <span className="text-xs text-slate-400">~{phase.estimatedWeeks} weeks</span>
              </div>
              <p className="text-xs text-slate-400">{phase.goal}</p>
              <div className="space-y-2 pt-1">
                {phase.tasks.map((task) => (
                  <button
                    key={task.taskId}
                    type="button"
                    onClick={() => handleToggleTask(task.taskId, task.completed)}
                    className="w-full text-left flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 hover:border-indigo-500/40 transition"
                  >
                    <div className="flex items-start gap-3">
                      {task.completed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 text-slate-500 shrink-0" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${task.completed ? 'line-through text-slate-500' : 'text-white'}`}>
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                      </div>
                    </div>
                    <Badge tone="slate">~{task.estimatedHours}h</Badge>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Sparkles} title="No roadmap generated yet" description="Run a skill gap assessment above to generate your personalized phased roadmap." />
      )}
    </div>
  );
}
