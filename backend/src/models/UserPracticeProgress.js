import mongoose from 'mongoose';

const codingNoteSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion', required: true },
    note: { type: String, maxlength: 4000, default: '' },
    updatedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const userPracticeProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    // Coding progress
    codingBookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion' }],
    codingRevisionMarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion' }],
    codingRecentAttemptedIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion' }],
    codingNotes: { type: [codingNoteSchema], default: [] },
    // Aptitude progress
    aptitudeBookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeQuestion' }],
    recentAptitudeQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeQuestion' }],
    // Interview progress
    recentInterviewQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'InterviewQuestion' }]
  },
  { timestamps: true }
);

export const UserPracticeProgress = mongoose.model('UserPracticeProgress', userPracticeProgressSchema);
