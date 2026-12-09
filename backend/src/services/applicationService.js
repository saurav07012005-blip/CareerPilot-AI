import { Application, APPLICATION_STATUSES } from '../models/Application.js';
import { Notification } from '../models/Notification.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { escapeRegex } from '../utils/sanitize.js';

export async function listApplications(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 50, maxLimit: 100 });
  const filter = { userId };

  if (query.status && APPLICATION_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }
  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { notes: rx }];
  }

  const [items, total, allApps] = await Promise.all([
    Application.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    Application.countDocuments(filter),
    Application.find({ userId }).lean()
  ]);

  const statusCounts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
  const now = new Date();
  const upcomingInterviews = [];

  for (const app of allApps) {
    if (statusCounts[app.status] !== undefined) statusCounts[app.status] += 1;
    if (app.interviewDate && new Date(app.interviewDate) >= now) {
      upcomingInterviews.push({
        id: app._id,
        company: app.company,
        role: app.role,
        status: app.status,
        interviewDate: app.interviewDate
      });
    }
  }

  upcomingInterviews.sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

  return {
    items,
    stats: {
      total: allApps.length,
      byStatus: statusCounts,
      upcomingInterviewsCount: upcomingInterviews.length,
      upcomingInterviews: upcomingInterviews.slice(0, 10)
    },
    meta: buildPaginationMeta({ page, limit, total })
  };
}

export async function createApplication(userId, payload) {
  const status = payload.status || 'Interested';
  const app = await Application.create({
    userId,
    jobId: payload.jobId || null,
    company: payload.company,
    role: payload.role,
    applicationDate: payload.applicationDate || (status === 'Applied' ? new Date() : null),
    deadlineDate: payload.deadlineDate || null,
    description: payload.description || '',
    applyUrl: payload.applyUrl || '',
    status,
    interviewDate: payload.interviewDate || null,
    notes: payload.notes || '',
    salary: payload.salary || '',
    statusHistory: [
      {
        fromStatus: null,
        toStatus: status,
        changedAt: new Date(),
        note: 'Application record created'
      }
    ]
  });

  if (app.interviewDate) {
    await Notification.create({
      userId,
      type: 'interview_reminder',
      title: `Interview scheduled: ${app.company}`,
      body: `${app.role} interview recorded for ${new Date(app.interviewDate).toLocaleString()}.`,
      scheduledFor: app.interviewDate,
      relatedEntity: { entityType: 'Application', entityId: String(app._id) }
    });
  } else if (app.deadlineDate) {
    await Notification.create({
      userId,
      type: 'deadline_reminder',
      title: `Application deadline: ${app.company}`,
      body: `Deadline for ${app.role} is ${new Date(app.deadlineDate).toLocaleDateString()}.`,
      scheduledFor: app.deadlineDate,
      relatedEntity: { entityType: 'Application', entityId: String(app._id) }
    });
  }

  return app.toObject();
}

export async function updateApplication(userId, appId, updates) {
  const app = await Application.findOne({ _id: appId, userId });
  if (!app) throw Errors.notFound('Application not found');

  const previousStatus = app.status;
  const fields = [
    'company',
    'role',
    'applicationDate',
    'deadlineDate',
    'description',
    'applyUrl',
    'status',
    'interviewDate',
    'notes',
    'salary'
  ];

  for (const f of fields) {
    if (updates[f] !== undefined) {
      app[f] = updates[f];
    }
  }

  if (updates.status && updates.status !== previousStatus) {
    app.statusHistory.push({
      fromStatus: previousStatus,
      toStatus: updates.status,
      changedAt: new Date(),
      note: updates.statusNote || `Moved from ${previousStatus} to ${updates.status}`
    });
  }

  await app.save();

  if (updates.interviewDate) {
    await Notification.create({
      userId,
      type: 'interview_reminder',
      title: `Interview updated: ${app.company}`,
      body: `${app.role} interview scheduled for ${new Date(updates.interviewDate).toLocaleString()}.`,
      scheduledFor: updates.interviewDate,
      relatedEntity: { entityType: 'Application', entityId: String(app._id) }
    });
  }

  return app.toObject();
}

export async function deleteApplication(userId, appId) {
  const deleted = await Application.findOneAndDelete({ _id: appId, userId });
  if (!deleted) throw Errors.notFound('Application not found');
  return { deleted: true, id: appId };
}
