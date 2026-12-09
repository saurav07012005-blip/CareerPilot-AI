import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Interested',
  'Applied',
  'Online Assessment',
  'Technical Interview',
  'HR Interview',
  'Selected',
  'Rejected'
];

const statusHistorySchema = new mongoose.Schema(
  {
    fromStatus: { type: String, default: null },
    toStatus: { type: String, enum: APPLICATION_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, default: '' }
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    applicationDate: { type: Date, default: null },
    deadlineDate: { type: Date, default: null },
    description: { type: String, maxlength: 5000, default: '' },
    applyUrl: { type: String, trim: true, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Interested',
      index: true
    },
    interviewDate: { type: Date, default: null },
    notes: { type: String, maxlength: 3000, default: '' },
    salary: { type: String, trim: true, maxlength: 120, default: '' },
    statusHistory: { type: [statusHistorySchema], default: [] }
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, status: 1, interviewDate: 1 });
applicationSchema.index({ userId: 1, createdAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
