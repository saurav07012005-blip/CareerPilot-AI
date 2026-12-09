import mongoose from 'mongoose';

const roadmapResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    url: { type: String, default: '' },
    type: { type: String, default: 'article' }
  },
  { _id: false }
);

const roadmapTaskSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    skillTag: { type: String, default: '' },
    estimatedHours: { type: Number, default: 4 },
    resources: { type: [roadmapResourceSchema], default: [] },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null }
  },
  { _id: false }
);

const roadmapPhaseSchema = new mongoose.Schema(
  {
    phaseNumber: { type: Number, required: true },
    title: { type: String, required: true },
    goal: { type: String, default: '' },
    estimatedWeeks: { type: Number, default: 2 },
    tasks: { type: [roadmapTaskSchema], default: [] }
  },
  { _id: false }
);

const learningRoadmapSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'SkillAssessment', default: null },
    targetRole: { type: String, required: true, trim: true, maxlength: 140 },
    phases: { type: [roadmapPhaseSchema], default: [] },
    completion: {
      completedTasks: { type: Number, default: 0 },
      totalTasks: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    source: { type: String, enum: ['curated', 'curated+ai'], default: 'curated' },
    generatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

learningRoadmapSchema.index({ userId: 1, createdAt: -1 });

export const LearningRoadmap = mongoose.model('LearningRoadmap', learningRoadmapSchema);
