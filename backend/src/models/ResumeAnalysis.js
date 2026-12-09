import mongoose from 'mongoose';

const criterionScoreSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    applicable: { type: Boolean, default: true },
    isDeterministic: { type: Boolean, default: true },
    rationale: { type: String, required: true }
  },
  { _id: false }
);

const recommendationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    category: { type: String, default: 'general' },
    text: { type: String, required: true },
    evidence: { type: String, default: '' },
    source: { type: String, enum: ['deterministic', 'ai', 'general'], default: 'ai' },
    status: { type: String, enum: ['pending', 'accepted', 'dismissed'], default: 'pending' },
    editedText: { type: String, default: '' }
  },
  { _id: false }
);

const resumeAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true, index: true },
    targetRole: { type: String, trim: true, maxlength: 120, default: '' },
    isFresherMode: { type: Boolean, default: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    deterministicScore: { type: Number, required: true, min: 0, max: 100 },
    scoreLabel: { type: String, default: 'Estimated ATS compatibility' },
    disclaimer: {
      type: String,
      default:
        'Educational estimate based on visible heuristics and AI assessment. Not an official score from an employer ATS.'
    },
    rubricVersion: { type: String, default: '1.0.0' },
    scoringBreakdown: { type: [criterionScoreSchema], default: [] },
    aiAssessmentStatus: {
      type: String,
      enum: ['completed', 'unavailable', 'error', 'skipped'],
      default: 'unavailable'
    },
    aiErrorMessage: { type: String, default: '' },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    missingSections: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    grammarSuggestions: { type: [String], default: [] },
    formattingSuggestions: { type: [String], default: [] },
    projectFeedback: { type: [String], default: [] },
    experienceFeedback: { type: [String], default: [] },
    recommendations: { type: [recommendationSchema], default: [] },
    caveats: { type: [String], default: [] },
    providerMeta: {
      provider: { type: String, default: 'deterministic' },
      model: { type: String, default: '' },
      promptVersion: { type: String, default: '' },
      schemaVersion: { type: String, default: '' },
      latencyMs: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });
resumeAnalysisSchema.index({ userId: 1, resumeId: 1, createdAt: -1 });

export const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
