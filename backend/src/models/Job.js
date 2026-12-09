import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    location: { type: String, trim: true, maxlength: 160, default: 'India' },
    remoteStatus: { type: String, enum: ['onsite', 'hybrid', 'remote'], default: 'onsite', index: true },
    description: { type: String, required: true, maxlength: 10000 },
    requiredSkills: { type: [String], default: [], index: true },
    preferredSkills: { type: [String], default: [] },
    experienceLevel: { type: String, trim: true, maxlength: 80, default: 'Fresher / 0-1 years' },
    employmentType: {
      type: String,
      enum: ['full-time', 'internship', 'part-time', 'contract'],
      default: 'full-time',
      index: true
    },
    salaryRange: { type: String, trim: true, maxlength: 120, default: 'Not disclosed' },
    applyUrl: { type: String, trim: true, maxlength: 500, default: '' },
    source: { type: String, trim: true, maxlength: 100, default: 'admin-curated' },
    isDemo: { type: Boolean, default: false, index: true },
    status: { type: String, enum: ['active', 'archived'], default: 'active', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    postedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, location: 1, postedAt: -1 });
jobSchema.index({ title: 'text', company: 'text', description: 'text', requiredSkills: 'text' });

export const Job = mongoose.model('Job', jobSchema);
