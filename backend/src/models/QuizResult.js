import mongoose from 'mongoose';

const quizResponseSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeQuestion', required: true },
    selectedOption: { type: Number, default: null }, // Original option index after un-shuffling
    correctOption: { type: Number, default: null },
    isCorrect: { type: Boolean, default: false },
    isAttempted: { type: Boolean, default: false },
    timeSpentSeconds: { type: Number, default: 0 },
    topic: { type: String, default: '' },
    difficulty: { type: String, default: '' }
  },
  { _id: false }
);

const quizResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: ['quantitative', 'logical', 'verbal', 'data_interpretation', 'technical', 'mixed'],
      default: 'mixed'
    },
    topic: { type: String, default: 'All' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'mixed'], default: 'mixed' },
    companyTag: { type: String, default: '' },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeQuestion' }],
    // Maps questionId -> shuffled option order array [origIdx0, origIdx1, ...] so answers map safely
    questionOptionOrders: { type: mongoose.Schema.Types.Mixed, default: {} },
    draftResponses: { type: mongoose.Schema.Types.Mixed, default: {} },
    markedForReviewIds: { type: [String], default: [] },
    negativeMarkingEnabled: { type: Boolean, default: false },
    negativeMarkPerWrong: { type: Number, default: 0.25 },
    marksPerQuestion: { type: Number, default: 1 },
    responses: { type: [quizResponseSchema], default: [] },
    score: { type: Number, default: 0 }, // Correct count
    totalMarks: { type: Number, default: 0 }, // Net marks (after negative marking if enabled)
    maxMarks: { type: Number, default: 0 },
    attemptedCount: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    unattemptedCount: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    topicBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
    difficultyBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
    durationSeconds: { type: Number, default: 0 },
    timeLimitSeconds: { type: Number, default: 600 },
    autoSubmitted: { type: Boolean, default: false },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress', index: true },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

quizResultSchema.index({ userId: 1, createdAt: -1 });
quizResultSchema.index({ userId: 1, status: 1, completedAt: -1 });

export const QuizResult = mongoose.model('QuizResult', quizResultSchema);
