import { z } from 'zod';
import { env, isGeminiConfigured } from '../config/env.js';
import { logger } from '../config/logger.js';

export class AIProviderError extends Error {
  constructor(category, message, meta = {}) {
    super(message);
    this.name = 'AIProviderError';
    this.category = category; // 'unconfigured' | 'quota' | 'rate_limit' | 'timeout' | 'unavailable' | 'malformed_output'
    this.meta = meta;
  }
}

/**
 * Abstract AIProvider interface and orchestrator with:
 * - Centralized configuration, timeouts & bounded retries
 * - Zod schema validation on structured JSON responses
 * - Explicit error categories (never masks failures as fake success)
 */
export class BaseAIProvider {
  constructor(name) {
    this.name = name;
  }

  isConfigured() {
    return false;
  }

  async generateText(_prompt, _options = {}) {
    throw new AIProviderError('unavailable', 'Not implemented');
  }

  async generateStructured({ systemPrompt, userPrompt, schema, promptVersion = '1.0', schemaVersion = '1.0', maxTokens = 2048, temperature = 0.2 }) {
    if (!this.isConfigured()) {
      throw new AIProviderError('unconfigured', 'AI provider API key is not configured.');
    }

    const maxRetries = Math.max(0, Math.min(3, env.aiMaxRetries));
    let lastError = null;
    const start = Date.now();

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const retryHint =
          attempt > 0
            ? '\n\nIMPORTANT: Your previous response did not match the required JSON schema. Return ONLY valid raw JSON with no markdown fences or commentary.'
            : '';

        const rawText = await this.generateText(`${systemPrompt}\n\n${userPrompt}${retryHint}`, {
          maxTokens,
          temperature,
          expectJson: true
        });

        const parsedJson = extractJsonFromText(rawText);
        const validated = schema.safeParse(parsedJson);

        if (!validated.success) {
          throw new AIProviderError('malformed_output', 'Model response failed schema validation', {
            issues: validated.error.issues.slice(0, 5)
          });
        }

        return {
          data: validated.data,
          meta: {
            provider: this.name,
            model: env.geminiModel,
            promptVersion,
            schemaVersion,
            latencyMs: Date.now() - start,
            attempts: attempt + 1
          }
        };
      } catch (err) {
        lastError = err;
        // Do not retry on unconfigured, quota, or rate_limit
        if (
          err instanceof AIProviderError &&
          ['unconfigured', 'quota', 'rate_limit'].includes(err.category)
        ) {
          throw err;
        }
        logger.warn('AI structured generation attempt failed', {
          provider: this.name,
          attempt: attempt + 1,
          category: err.category || 'unknown',
          message: err.message
        });
      }
    }

    throw lastError instanceof AIProviderError
      ? lastError
      : new AIProviderError('unavailable', lastError?.message || 'AI request failed');
  }
}

export function extractJsonFromText(raw) {
  if (!raw || typeof raw !== 'string') {
    throw new AIProviderError('malformed_output', 'Empty AI response');
  }
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  const firstBracket = candidate.indexOf('[');
  let jsonSlice = candidate;
  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    const lastBrace = candidate.lastIndexOf('}');
    if (lastBrace > firstBrace) jsonSlice = candidate.slice(firstBrace, lastBrace + 1);
  } else if (firstBracket !== -1) {
    const lastBracket = candidate.lastIndexOf(']');
    if (lastBracket > firstBracket) jsonSlice = candidate.slice(firstBracket, lastBracket + 1);
  }

  try {
    return JSON.parse(jsonSlice);
  } catch {
    throw new AIProviderError('malformed_output', 'AI returned invalid JSON');
  }
}

let activeProvider = null;

export function setAIProvider(providerInstance) {
  activeProvider = providerInstance;
}

export function getAIProvider() {
  return activeProvider;
}

export function getAIProviderStatus() {
  return {
    provider: activeProvider?.name || 'gemini',
    configured: activeProvider ? activeProvider.isConfigured() : isGeminiConfigured(),
    model: env.geminiModel
  };
}

export { z };
