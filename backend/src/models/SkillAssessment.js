import mongoose from 'mongoose';

const skillGapItemSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    rationale: { type: String, required: true },
    estimatedHours: { type: Number, default: 10 },
    category: { type: String, default: 'core' }
  },
  { _id: false }
);

const skillAssessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole: { type: String, required: true, trim: true, maxlength: 140 },
    currentSkills: { type: [String], default: [] },
    requiredSkills: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    gaps: { type: [skillGapItemSchema], default: [] },
    priorities: { type: [String], default: [] },
    readinessPercentage: { type: Number, min: 0, max: 100, default: 0 },
    source: { type: String, enum: ['curated', 'curated+ai'], default: 'curated' },
    providerMeta: {
      provider: { type: String, default: 'curated-framework' },
      model: { type: String, default: '' }
    }
  },
  { timestamps: true }
);

skillAssessmentSchema.index({ userId: 1, createdAt: -1 });

export const SkillAssessment = mongoose.model('SkillAssessment', skillAssessmentSchema);
