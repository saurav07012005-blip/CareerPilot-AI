import mongoose from 'mongoose';

const codingSubmissionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion', required: true, index: true },
    language: { type: String, enum: ['cpp', 'java', 'python', 'javascript'], required: true },
    sourceCode: { type: String, required: true, maxlength: 50000 },
    mode: { type: String, enum: ['run', 'submit'], default: 'submit' },
    providerName: { type: String, default: 'judge0' },
    providerToken: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'queued',
        'accepted',
        'wrong_answer',
        'time_limit_exceeded',
        'runtime_error',
        'compile_error',
        'provider_unavailable',
        'error'
      ],
      default: 'queued'
    },
    resultsSummary: {
      passedCount: { type: Number, default: 0 },
      totalCount: { type: Number, default: 0 },
      executionTimeMs: { type: Number, default: null },
      memoryKb: { type: Number, default: null },
      testResults: { type: [mongoose.Schema.Types.Mixed], default: [] },
      stderr: { type: String, default: '' },
      compileOutput: { type: String, default: '' }
    },
    submittedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

codingSubmissionSchema.index({ userId: 1, submittedAt: -1 });
codingSubmissionSchema.index({ userId: 1, questionId: 1, status: 1 });

export const CodingSubmission = mongoose.model('CodingSubmission', codingSubmissionSchema);
