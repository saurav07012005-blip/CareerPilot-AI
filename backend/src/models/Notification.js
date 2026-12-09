import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'deadline_reminder',
        'interview_reminder',
        'learning_reminder',
        'goal_completed',
        'system',
        'verification'
      ],
      default: 'system',
      index: true
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    readAt: { type: Date, default: null, index: true },
    scheduledFor: { type: Date, default: null },
    relatedEntity: {
      entityType: { type: String, default: '' },
      entityId: { type: String, default: '' }
    },
    emailDelivery: {
      status: {
        type: String,
        enum: ['not_requested', 'not_configured', 'opted_out', 'sent', 'failed'],
        default: 'not_requested'
      },
      attemptedAt: { type: Date, default: null },
      messageId: { type: String, default: '' },
      error: { type: String, default: '' }
    }
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
