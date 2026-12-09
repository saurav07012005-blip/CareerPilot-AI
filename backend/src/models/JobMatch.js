import mongoose from 'mongoose';

const optimizedSectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    sectionName: { type: String, required: true },
    originalText: { type: String, default: '' },
    suggestedText: { type: String, required: true },
    factualPreservationNote: { type: String, default: '' },
    status: { type: String, enum: ['pending_review', 'approved', 'rejected'], default: 'pending_review' }
  },
  { _id: false }
);

const jobMatchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },
    resumeVersionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ResumeVersion', default: null },
    resumeLabel: { type: String, default: '' },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    jobTitle: { type: String, trim: true, maxlength: 180, default: 'Target Role' },
    company: { type: String, trim: true, maxlength: 160, default: '' },
    sourceType: { type: String, enum: ['paste', 'upload', 'job_listing'], default: 'paste' },
    jobDescriptionSnapshot: { type: String, required: true, maxlength: 15000 },
    extractedRequirements: {
      requiredSkills: { type: [String], default: [] },
      preferredSkills: { type: [String], default: [] },
      experienceRequirements: { type: String, default: '' },
      educationRequirements: { type: String, default: '' },
      responsibilities: { type: [String], default: [] },
      keywords: { type: [String], default: [] }
    },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    matchBreakdown: {
      skillsMatch: { type: Number, min: 0, max: 100, default: 0 },
      experienceMatch: { type: Number, min: 0, max: 100, default: 0 },
      educationMatch: { type: Number, min: 0, max: 100, default: 0 },
      keywordMatch: { type: Number, min: 0, max: 100, default: 0 }
    },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    matchedEvidence: { type: [String], default: [] },
    missingRequirements: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    optimizedSections: { type: [optimizedSectionSchema], default: [] },
    providerMeta: {
      provider: { type: String, default: 'deterministic' },
      model: { type: String, default: '' },
      aiStatus: { type: String, default: 'completed' }
    }
  },
  { timestamps: true }
);

jobMatchSchema.index({ userId: 1, createdAt: -1 });

export const JobMatch = mongoose.model('JobMatch', jobMatchSchema);
