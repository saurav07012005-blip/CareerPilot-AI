import mongoose from 'mongoose';

const codingExampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: '' }
  },
  { _id: false }
);

const codingTestCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, default: false }
  },
  { _id: false }
);

const codingQuestionSchema = new mongoose.Schema(
  {
    problemCode: { type: String, default: '', index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    statement: { type: String, required: true, maxlength: 12000 },
    inputFormat: { type: String, default: '' },
    outputFormat: { type: String, default: '' },
    constraints: { type: [String], default: [] },
    examples: { type: [codingExampleSchema], default: [] },
    testCases: { type: [codingTestCaseSchema], default: [] },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy', index: true },
    topic: { type: String, required: true, trim: true, index: true },
    topicTags: { type: [String], default: [], index: true },
    roadmapTier: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
      index: true
    },
    companyTags: { type: [String], default: [], index: true },
    hints: { type: [String], default: [] },
    editorial: { type: String, default: '' },
    expectedComplexity: {
      time: { type: String, default: 'O(N)' },
      space: { type: String, default: 'O(1)' }
    },
    supportedLanguages: {
      type: [String],
      default: ['cpp', 'java', 'python', 'javascript']
    },
    starterCode: {
      cpp: { type: String, default: '' },
      java: { type: String, default: '' },
      python: { type: String, default: '' },
      javascript: { type: String, default: '' }
    },
    referenceSolutions: {
      javascript: { type: String, default: '' },
      python: { type: String, default: '' },
      cpp: { type: String, default: '' },
      java: { type: String, default: '' }
    },
    isDailyChallenge: { type: Boolean, default: false, index: true },
    dailyChallengeDate: { type: String, default: '' },
    status: { type: String, enum: ['active', 'archived'], default: 'active', index: true }
  },
  { timestamps: true }
);

codingQuestionSchema.index({ status: 1, topic: 1, difficulty: 1 });
codingQuestionSchema.index({ status: 1, roadmapTier: 1, difficulty: 1 });

export const CodingQuestion = mongoose.model('CodingQuestion', codingQuestionSchema);
