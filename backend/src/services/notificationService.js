import { Notification } from '../models/Notification.js';
import { Application } from '../models/Application.js';
import { LearningRoadmap } from '../models/LearningRoadmap.js';
import { User } from '../models/User.js';
import { isSmtpConfigured } from '../config/env.js';
import { sendEmail } from '../providers/smtpProvider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

export async function listNotifications(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { userId };
  if (query.unreadOnly === 'true') filter.readAt = null;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, readAt: null })
  ]);

  return {
    items,
    unreadCount,
    smtpConfigured: isSmtpConfigured(),
    meta: buildPaginationMeta({ page, limit, total })
  };
}

export async function markNotificationRead(userId, notificationId) {
  const notif = await Notification.findOne({ _id: notificationId, userId });
  if (!notif) throw Errors.notFound('Notification not found');
  if (!notif.readAt) {
    notif.readAt = new Date();
    await notif.save();
  }
  return notif.toObject();
}

export async function markAllNotificationsRead(userId) {
  const result = await Notification.updateMany(
    { userId, readAt: null },
    { $set: { readAt: new Date() } }
  );
  return { modifiedCount: result.modifiedCount };
}

export async function createNotificationWithOptionalEmail({ userId, type = 'system', title, body, scheduledFor = null, relatedEntity = {} }) {
  const user = await User.findById(userId).select('email name preferences').lean();
  let emailDelivery = { status: 'not_requested', attemptedAt: null, messageId: '', error: '' };

  if (user) {
    if (!user.preferences?.emailNotifications) {
      emailDelivery = { status: 'opted_out', attemptedAt: null, messageId: '', error: '' };
    } else if (!isSmtpConfigured()) {
      emailDelivery = { status: 'not_configured', attemptedAt: new Date(), messageId: '', error: 'SMTP is not configured' };
    } else {
      const res = await sendEmail({
        to: user.email,
        subject: `CareerPilot AI: ${title}`,
        text: body,
        html: `<p>Hi ${user.name},</p><p>${body}</p>`
      });
      emailDelivery = {
        status: res.sent ? 'sent' : 'failed',
        attemptedAt: new Date(),
        messageId: res.messageId || '',
        error: res.error || ''
      };
    }
  }

  const notif = await Notification.create({
    userId,
    type,
    title,
    body,
    scheduledFor,
    relatedEntity,
    emailDelivery
  });

  return notif.toObject();
}

export async function syncUserReminders(userId) {
  const now = new Date();
  const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const created = [];

  const upcomingApps = await Application.find({
    userId,
    $or: [
      { interviewDate: { $gte: now, $lte: inThreeDays } },
      { deadlineDate: { $gte: now, $lte: inThreeDays } }
    ]
  }).lean();

  for (const app of upcomingApps) {
    const isInterview = app.interviewDate && new Date(app.interviewDate) <= inThreeDays;
    const type = isInterview ? 'interview_reminder' : 'deadline_reminder';
    const existing = await Notification.findOne({
      userId,
      type,
      'relatedEntity.entityId': String(app._id),
      createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) }
    });
    if (!existing) {
      const n = await createNotificationWithOptionalEmail({
        userId,
        type,
        title: isInterview ? `Upcoming Interview: ${app.company}` : `Upcoming Deadline: ${app.company}`,
        body: isInterview
          ? `Your ${app.role} interview at ${app.company} is scheduled for ${new Date(app.interviewDate).toLocaleString()}.`
          : `Application deadline for ${app.role} at ${app.company} is ${new Date(app.deadlineDate).toLocaleDateString()}.`,
        scheduledFor: isInterview ? app.interviewDate : app.deadlineDate,
        relatedEntity: { entityType: 'Application', entityId: String(app._id) }
      });
      created.push(n);
    }
  }

  const incompleteRoadmaps = await LearningRoadmap.find({
    userId,
    'completion.percentage': { $lt: 100 }
  }).limit(1).lean();

  if (incompleteRoadmaps.length > 0) {
    const rm = incompleteRoadmaps[0];
    const recentLearning = await Notification.findOne({
      userId,
      type: 'learning_reminder',
      createdAt: { $gte: new Date(now.getTime() - 48 * 60 * 60 * 1000) }
    });
    if (!recentLearning) {
      const n = await createNotificationWithOptionalEmail({
        userId,
        type: 'learning_reminder',
        title: `Continue your ${rm.targetRole} roadmap`,
        body: `You are ${rm.completion?.percentage || 0}% complete. Knock out one task today to keep momentum!`,
        relatedEntity: { entityType: 'LearningRoadmap', entityId: String(rm._id) }
      });
      created.push(n);
    }
  }

  return { syncedCount: created.length, created };
}
