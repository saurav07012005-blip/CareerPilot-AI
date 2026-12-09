import mongoose from 'mongoose';

const reportedContentSchema = new mongoose.Schema(
  {
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    entityType: {
      type: String,
      enum: ['job', 'coding_question', 'aptitude_question', 'learning_resource', 'other'],
      required: true
    },
    entityId: { type: String, required: true },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    details: { type: String, trim: true, maxlength: 1500, default: '' },
    status: {
      type: String,
      enum: ['open', 'reviewing', 'resolved', 'dismissed'],
      default: 'open',
      index: true
    },
    resolutionNote: { type: String, maxlength: 1000, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

reportedContentSchema.index({ status: 1, createdAt: -1 });

export const ReportedContent = mongoose.model('ReportedContent', reportedContentSchema);
