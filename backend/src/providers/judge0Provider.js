import { env, isJudge0Configured } from '../config/env.js';
import { logger } from '../config/logger.js';

const LANGUAGE_MAP = {
  cpp: 54, // C++ (GCC 9.2.0)
  java: 62, // Java (OpenJDK 13.0.1)
  python: 71, // Python (3.8.1)
  javascript: 63 // JavaScript (Node.js 12.14.0)
};

export function getJudge0Status() {
  return {
    provider: 'judge0',
    configured: isJudge0Configured(),
    supportedLanguages: Object.keys(LANGUAGE_MAP)
  };
}

function mapJudge0Status(statusId) {
  if (statusId === 3) return 'accepted';
  if (statusId === 4) return 'wrong_answer';
  if (statusId === 5) return 'time_limit_exceeded';
  if (statusId === 6) return 'compile_error';
  if (statusId >= 7 && statusId <= 12) return 'runtime_error';
  if (statusId === 1 || statusId === 2) return 'queued';
  return 'error';
}

/**
 * Isolated external execution through Judge0.
 * Never executes arbitrary user code locally on the Node.js server.
 */
export async function executeWithJudge0({ language, sourceCode, testCases = [] }) {
  if (!isJudge0Configured()) {
    return {
      configured: false,
      status: 'provider_unavailable',
      message: 'Judge0 execution credentials are not configured on the server.'
    };
  }

  const languageId = LANGUAGE_MAP[language];
  if (!languageId) {
    return {
      configured: true,
      status: 'error',
      message: `Unsupported language: ${language}`
    };
  }

  const baseUrl = env.judge0ApiUrl.replace(/\/+$/, '');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (env.judge0ApiKey) {
    headers['X-RapidAPI-Key'] = env.judge0ApiKey;
  }
  if (env.judge0Host) {
    headers['X-RapidAPI-Host'] = env.judge0Host;
  }

  const casesToRun = testCases.length > 0 ? testCases : [{ input: '', expectedOutput: '' }];
  const testResults = [];
  let passedCount = 0;
  let overallStatus = 'accepted';
  let lastToken = '';
  let maxTimeMs = 0;
  let maxMemoryKb = 0;
  let stderr = '';
  let compileOutput = '';

  for (let i = 0; i < casesToRun.length; i++) {
    const tc = casesToRun[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(`${baseUrl}/submissions?base64_encoded=false&wait=true`, {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          language_id: languageId,
          source_code: sourceCode,
          stdin: tc.input || '',
          expected_output: tc.expectedOutput ?? ''
        })
      });

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        logger.warn('Judge0 returned non-OK status', { status: response.status, body: text.slice(0, 200) });
        return {
          configured: true,
          status: 'error',
          message: `Judge0 execution service returned HTTP ${response.status}`
        };
      }

      const data = await response.json();
      lastToken = data.token || lastToken;
      const statusId = data.status?.id;
      const mapped = mapJudge0Status(statusId);
      const passed = mapped === 'accepted';
      if (passed) passedCount += 1;
      else if (overallStatus === 'accepted') overallStatus = mapped;

      const timeMs = data.time ? Math.round(Number.parseFloat(data.time) * 1000) : null;
      if (timeMs !== null && timeMs > maxTimeMs) maxTimeMs = timeMs;
      if (data.memory && data.memory > maxMemoryKb) maxMemoryKb = data.memory;
      if (data.stderr) stderr = data.stderr;
      if (data.compile_output) compileOutput = data.compile_output;

      testResults.push({
        caseIndex: i + 1,
        isHidden: Boolean(tc.isHidden),
        passed,
        status: mapped,
        statusDescription: data.status?.description || mapped,
        stdout: tc.isHidden ? undefined : (data.stdout ?? ''),
        expectedOutput: tc.isHidden ? undefined : (tc.expectedOutput ?? ''),
        timeMs
      });

      if (mapped === 'compile_error') break;
    } catch (err) {
      const isTimeout = err.name === 'AbortError';
      return {
        configured: true,
        status: isTimeout ? 'time_limit_exceeded' : 'error',
        message: isTimeout ? 'Execution request to Judge0 timed out.' : `Judge0 request failed: ${err.message}`
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    configured: true,
    providerToken: lastToken,
    status: overallStatus,
    resultsSummary: {
      passedCount,
      totalCount: casesToRun.length,
      executionTimeMs: maxTimeMs || null,
      memoryKb: maxMemoryKb || null,
      testResults,
      stderr,
      compileOutput
    }
  };
}
