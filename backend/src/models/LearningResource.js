import mongoose from 'mongoose';

const learningResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, maxlength: 1500, default: '' },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    category: { type: String, required: true, trim: true, index: true },
    topic: { type: String, trim: true, default: '', index: true },
    resourceType: {
      type: String,
      enum: ['article', 'video', 'course', 'documentation', 'practice'],
      default: 'article'
    },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    status: { type: String, enum: ['active', 'archived'], default: 'active', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

export const LearningResource = mongoose.model('LearningResource', learningResourceSchema);
