import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    targetRole: { type: String, trim: true, maxlength: 120, default: '' },
    sourceType: { type: String, enum: ['upload', 'builder'], required: true, default: 'upload' },
    fileMeta: {
      originalName: { type: String, default: '' },
      storedName: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      sizeBytes: { type: Number, default: 0 },
      sha256: { type: String, default: '' },
      extension: { type: String, default: '' }
    },
    structuredContent: { type: mongoose.Schema.Types.Mixed, default: null },
    extractedText: { type: String, default: '', select: false },
    wordCount: { type: Number, default: 0 },
    pageCountEstimate: { type: Number, default: 1 },
    extractionStatus: {
      type: String,
      enum: ['success', 'partial', 'failed', 'not_applicable'],
      default: 'success'
    },
    extractionWarnings: { type: [String], default: [] },
    version: { type: Number, default: 1, min: 1 },
    status: { type: String, enum: ['active', 'archived'], default: 'active', index: true },
    retentionExpiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, createdAt: -1 });

export const Resume = mongoose.model('Resume', resumeSchema);
