import mongoose from 'mongoose';

export const APTITUDE_CATEGORIES = [
  'quantitative',
  'logical',
  'verbal',
  'data_interpretation',
  'technical'
];

const aptitudeQuestionSchema = new mongoose.Schema(
  {
    questionCode: { type: String, default: '', index: true },
    question: { type: String, required: true, maxlength: 3000 },
    options: {
      type: [String],
      required: true,
      validate: [(v) => Array.isArray(v) && v.length >= 2 && v.length <= 6, 'Must have 2-6 options']
    },
    correctOption: { type: Number, required: true, min: 0, max: 5, select: false },
    explanation: { type: String, required: true, maxlength: 3000 },
    steps: { type: [String], default: [] },
    category: {
      type: String,
      enum: APTITUDE_CATEGORIES,
      required: true,
      index: true
    },
    topic: { type: String, required: true, trim: true, index: true },
    subtopic: { type: String, trim: true, default: '', index: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },
    recommendedTimeSeconds: { type: Number, default: 60 },
    marks: { type: Number, default: 1 },
    negativeMarks: { type: Number, default: 0.25 },
    companyTag: { type: String, trim: true, default: 'General Placement' },
    sourceLabel: { type: String, default: 'Original Practice Content' },
    status: { type: String, enum: ['active', 'archived'], default: 'active', index: true }
  },
  { timestamps: true }
);

aptitudeQuestionSchema.index({ status: 1, category: 1, topic: 1, difficulty: 1 });

export const AptitudeQuestion = mongoose.model('AptitudeQuestion', aptitudeQuestionSchema);
