import { Router } from 'express';
import { getDatabaseHealth } from '../config/db.js';
import { getAIProviderStatus } from '../providers/aiProvider.js';
import { getJudge0Status } from '../providers/judge0Provider.js';
import { getSmtpStatus } from '../providers/smtpProvider.js';
import { getJobApiStatus } from '../providers/jobApiProvider.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (req, res) => {
  const db = getDatabaseHealth();
  const statusCode = db.status === 'up' ? 200 : 503;
  return sendSuccess(
    res,
    {
      status: db.status === 'up' ? 'ok' : 'degraded',
      environment: env.nodeEnv,
      uptimeSeconds: Math.round(process.uptime()),
      database: db
    },
    undefined,
    statusCode
  );
});

router.get('/ready', (req, res) => {
  const db = getDatabaseHealth();
  const ready = db.status === 'up';
  return sendSuccess(
    res,
    {
      ready,
      checks: {
        database: db,
        ai: getAIProviderStatus(),
        judge0: getJudge0Status(),
        smtp: getSmtpStatus(),
        jobApi: getJobApiStatus()
      }
    },
    undefined,
    ready ? 200 : 503
  );
});

export default router;
