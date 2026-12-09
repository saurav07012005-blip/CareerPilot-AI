import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { generalLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';
import builderRoutes from './routes/builderRoutes.js';
import jobMatchRoutes from './routes/jobMatchRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import codingRoutes from './routes/codingRoutes.js';
import aptitudeRoutes from './routes/aptitudeRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.clientOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use(generalLimiter);

  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      if (env.nodeEnv !== 'test') {
        logger.info('HTTP request', {
          requestId: req.requestId,
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          durationMs: Date.now() - started
        });
      }
    });
    next();
  });

  // Health & Readiness endpoints
  app.use('/api/health', healthRoutes);
  app.use('/api/v1/health', healthRoutes);

  // Versioned REST API under /api/v1
  const v1 = express.Router();
  v1.use('/auth', authRoutes);
  v1.use('/users', userRoutes);
  v1.use('/dashboard', dashboardRoutes);
  v1.use('/resumes', resumeRoutes);
  v1.use('/analyses', analysisRoutes);
  v1.use('/resume-versions', builderRoutes);
  v1.use('/job-matches', jobMatchRoutes);
  v1.use('/jobs', jobRoutes);
  v1.use('/interviews', interviewRoutes);
  v1.use('/coding', codingRoutes);
  v1.use('/aptitude', aptitudeRoutes);
  v1.use('/skills', skillRoutes);
  v1.use('/roadmaps', roadmapRoutes);
  v1.use('/applications', applicationRoutes);
  v1.use('/chats', chatRoutes);
  v1.use('/notifications', notificationRoutes);
  v1.use('/resources', resourceRoutes);
  v1.use('/admin', adminRoutes);

  app.use('/api/v1', v1);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
