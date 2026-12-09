import mongoose from 'mongoose';

export const INTERVIEW_CATEGORIES = [
  'hr',
  'programming_fundamentals',
  'dsa',
  'dbms_sql',
  'operating_systems',
  'computer_networks',
  'software_engineering_web',
  'project_based',
  'company_specific'
];

const interviewQuestionSchema = new mongoose.Schema(
  {
    questionCode: { type: String, required: true, unique: true, trim: true },
    questionText: { type: String, required: true, maxlength: 2000 },
    category: {
      type: String,
      enum: INTERVIEW_CATEGORIES,
      required: true,
      index: true
    },
    subcategory: { type: String, required: true, trim: true, index: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
      index: true
    },
    expectedAnswerPoints: { type: [String], default: [] },
    evaluationCriteria: { type: [String], default: [] },
    sampleModelAnswer: { type: String, default: '', select: false },
    companyTag: { type: String, trim: true, default: '', index: true },
    questionType: {
      type: String,
      enum: ['hr', 'technical', 'behavioral', 'project', 'company_pattern'],
      default: 'technical',
      index: true
    },
    sourceLabel: {
      type: String,
      enum: ['general_practice', 'company_pattern'],
      default: 'general_practice'
    },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ isActive: 1, category: 1, difficulty: 1 });
interviewQuestionSchema.index({ isActive: 1, companyTag: 1, difficulty: 1 });

export const InterviewQuestion = mongoose.model('InterviewQuestion', interviewQuestionSchema);
