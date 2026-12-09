import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
    userAgent: { type: String, default: '' }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    isActive: { type: Boolean, default: true, index: true },
    emailVerifiedAt: { type: Date, default: null },
    emailVerifyTokenHash: { type: String, default: null, select: false },
    emailVerifyExpiresAt: { type: Date, default: null, select: false },
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpiresAt: { type: Date, default: null, select: false },
    college: { type: String, trim: true, maxlength: 160, default: '' },
    degree: { type: String, trim: true, maxlength: 100, default: '' },
    branch: { type: String, trim: true, maxlength: 100, default: '' },
    graduationYear: { type: Number, min: 1990, max: 2040, default: null },
    cgpa: { type: Number, min: 0, max: 10, default: null },
    preferredRole: { type: String, trim: true, maxlength: 120, default: '' },
    skills: { type: [String], default: [] },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    portfolioUrl: { type: String, trim: true, maxlength: 300, default: '' },
    githubUrl: { type: String, trim: true, maxlength: 300, default: '' },
    linkedinUrl: { type: String, trim: true, maxlength: 300, default: '' },
    photo: { type: String, trim: true, maxlength: 500, default: '' },
    preferences: {
      emailNotifications: { type: Boolean, default: false },
      aiConsentGiven: { type: Boolean, default: false },
      aiConsentAt: { type: Date, default: null },
      reducedMotion: { type: Boolean, default: false }
    },
    codingBookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion' }],
    refreshTokens: { type: [refreshTokenSchema], default: [], select: false },
    lastActiveAt: { type: Date, default: Date.now, index: true }
  },
  {
    timestamps: true
  }
);

userSchema.index({ role: 1, isActive: 1, createdAt: -1 });

userSchema.methods.toSafeProfile = function toSafeProfile() {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshTokens;
  delete obj.resetTokenHash;
  delete obj.resetTokenExpiresAt;
  delete obj.emailVerifyTokenHash;
  delete obj.emailVerifyExpiresAt;
  return obj;
};

export const User = mongoose.model('User', userSchema);
