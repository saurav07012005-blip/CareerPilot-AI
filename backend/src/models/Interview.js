import mongoose from 'mongoose';

const interviewQuestionSnapshotSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    bankQuestionId: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewQuestion', default: null },
    prompt: { type: String, required: true },
    category: { type: String, default: 'technical' },
    topic: { type: String, default: 'General' },
    difficulty: { type: String, default: 'medium' },
    companyTag: { type: String, default: '' },
    sourceLabel: { type: String, default: 'general_practice' },
    expectedPoints: { type: [String], default: [] },
    evaluationCriteria: { type: [String], default: [] }
  },
  { _id: false }
);

const interviewAnswerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    answerText: { type: String, default: '' },
    skipped: { type: Boolean, default: false },
    timeSpentSeconds: { type: Number, default: 0 },
    answeredAt: { type: Date, default: Date.now },
    evaluation: {
      technicalAccuracy: { type: Number, min: 0, max: 10, default: 0 },
      clarity: { type: Number, min: 0, max: 10, default: 0 },
      relevance: { type: Number, min: 0, max: 10, default: 0 },
      completeness: { type: Number, min: 0, max: 10, default: 0 },
      problemSolving: { type: Number, min: 0, max: 10, default: 0 },
      score: { type: Number, min: 0, max: 100, default: 0 },
      feedback: { type: String, default: '' },
      evidence: { type: String, default: '' },
      missingPoints: { type: [String], default: [] },
      incorrectConcepts: { type: [String], default: [] },
      suggestedAnswer: { type: String, default: '' },
      suggestedStructure: { type: String, default: '' },
      topicsToRevise: { type: [String], default: [] },
      source: { type: String, default: 'deterministic_fallback' }
    }
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    configuration: {
      role: { type: String, required: true, trim: true },
      category: { type: String, default: 'all' },
      companyCategory: {
        type: String,
        enum: ['product', 'service', 'startup', 'fintech', 'core-engineering'],
        default: 'product'
      },
      companyTag: { type: String, trim: true, default: '' },
      interviewType: {
        type: String,
        enum: ['technical', 'hr', 'behavioral', 'mixed', 'company_specific', 'project_based'],
        default: 'technical'
      },
      difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
      questionCount: { type: Number, min: 1, max: 25, default: 5 },
      durationMinutes: { type: Number, min: 3, max: 90, default: 15 },
      timePerQuestionSeconds: { type: Number, min: 60, max: 600, default: 180 }
    },
    status: {
      type: String,
      enum: ['in_progress', 'paused', 'completed', 'abandoned'],
      default: 'in_progress',
      index: true
    },
    currentQuestionIndex: { type: Number, default: 0 },
    questions: { type: [interviewQuestionSnapshotSchema], default: [] },
    draftAnswers: { type: mongoose.Schema.Types.Mixed, default: {} },
    answers: { type: [interviewAnswerSchema], default: [] },
    evaluationSummary: {
      overallFeedback: { type: String, default: '' },
      evaluationMode: { type: String, default: 'deterministic_fallback' },
      strengths: { type: [String], default: [] },
      improvementAreas: { type: [String], default: [] },
      topicsToRevise: { type: [String], default: [] },
      recommendedNextDifficulty: { type: String, default: 'medium' },
      providerMeta: {
        provider: { type: String, default: 'curated-question-bank' },
        model: { type: String, default: '' }
      }
    },
    totalScore: { type: Number, min: 0, max: 100, default: 0 },
    startedAt: { type: Date, default: Date.now },
    pausedAt: { type: Date, default: null },
    elapsedSeconds: { type: Number, default: 0 },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

interviewSchema.index({ userId: 1, createdAt: -1 });
interviewSchema.index({ userId: 1, 'configuration.category': 1, status: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);
