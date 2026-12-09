import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    messageId: { type: String, required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxlength: 20000 },
    source: { type: String, enum: ['user', 'ai', 'unavailable', 'fallback'], default: 'user' },
    providerMeta: {
      provider: { type: String, default: '' },
      model: { type: String, default: '' }
    },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const chatSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160, default: 'New Career Chat' },
    useProfileContext: { type: Boolean, default: true },
    messages: { type: [chatMessageSchema], default: [] },
    contextReferences: { type: [String], default: [] }
  },
  { timestamps: true }
);

chatSessionSchema.index({ userId: 1, updatedAt: -1 });

export const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
