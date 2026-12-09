import mongoose from 'mongoose';

const resumeVersionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    versionLabel: { type: String, trim: true, maxlength: 80, default: 'v1' },
    template: {
      type: String,
      enum: [
        'modern-professional',
        'classic-ats',
        'software-developer',
        'fresher-resume',
        'minimal-professional'
      ],
      default: 'fresher-resume'
    },
    structuredContent: {
      personalDetails: {
        fullName: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        location: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        github: { type: String, default: '' },
        portfolio: { type: String, default: '' }
      },
      summary: { type: String, default: '' },
      education: { type: [mongoose.Schema.Types.Mixed], default: [] },
      skills: { type: [String], default: [] },
      projects: { type: [mongoose.Schema.Types.Mixed], default: [] },
      internships: { type: [mongoose.Schema.Types.Mixed], default: [] },
      experience: { type: [mongoose.Schema.Types.Mixed], default: [] },
      certifications: { type: [mongoose.Schema.Types.Mixed], default: [] },
      achievements: { type: [String], default: [] },
      activities: { type: [String], default: [] },
      positionsOfResponsibility: { type: [String], default: [] },
      languages: { type: [String], default: [] },
      sectionOrder: {
        type: [String],
        default: [
          'summary',
          'education',
          'skills',
          'projects',
          'internships',
          'experience',
          'certifications',
          'achievements',
          'positionsOfResponsibility',
          'activities',
          'languages'
        ]
      }
    }
  },
  { timestamps: true }
);

resumeVersionSchema.index({ userId: 1, updatedAt: -1 });

export const ResumeVersion = mongoose.model('ResumeVersion', resumeVersionSchema);
