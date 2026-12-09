import { GoogleGenerativeAI } from '@google/generative-ai';
import { env, isGeminiConfigured } from '../config/env.js';
import { AIProviderError, BaseAIProvider, setAIProvider } from './aiProvider.js';

export class GeminiAIProvider extends BaseAIProvider {
  constructor() {
    super('gemini');
  }

  isConfigured() {
    return isGeminiConfigured();
  }

  async generateText(prompt, { maxTokens = 2048, temperature = 0.2, expectJson = false } = {}) {
    if (!this.isConfigured()) {
      throw new AIProviderError('unconfigured', 'GEMINI_API_KEY is not configured on the server.');
    }

    const genAI = new GoogleGenerativeAI(env.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: env.geminiModel,
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature,
        ...(expectJson ? { responseMimeType: 'application/json' } : {})
      }
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.aiTimeoutMs);

    try {
      const result = await Promise.race([
        model.generateContent(prompt),
        new Promise((_, reject) => {
          controller.signal.addEventListener('abort', () => {
            reject(new AIProviderError('timeout', `Gemini request timed out after ${env.aiTimeoutMs}ms`));
          });
        })
      ]);

      const text = result?.response?.text?.();
      if (!text) {
        throw new AIProviderError('malformed_output', 'Gemini returned an empty text payload');
      }
      return text;
    } catch (err) {
      if (err instanceof AIProviderError) throw err;
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('429') || msg.includes('rate limit')) {
        throw new AIProviderError('rate_limit', 'Gemini rate limit exceeded. Please try again shortly.');
      }
      if (msg.includes('quota') || msg.includes('resource_exhausted')) {
        throw new AIProviderError('quota', 'Gemini API quota exhausted.');
      }
      if (msg.includes('timeout') || msg.includes('abort')) {
        throw new AIProviderError('timeout', 'Gemini request timed out.');
      }
      if (msg.includes('404') || msg.includes('not found') || msg.includes('model')) {
        throw new AIProviderError('unavailable', `Configured Gemini model (${env.geminiModel}) is unavailable.`);
      }
      throw new AIProviderError('unavailable', `Gemini request failed: ${err?.message || 'Unknown error'}`);
    } finally {
      clearTimeout(timer);
    }
  }
}

export const geminiProvider = new GeminiAIProvider();
setAIProvider(geminiProvider);
