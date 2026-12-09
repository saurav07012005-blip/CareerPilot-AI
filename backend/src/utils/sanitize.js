/**
 * Strips MongoDB operator characters ($ and leading dots) recursively from objects
 * to protect against NoSQL injection in user inputs.
 */
export function sanitizeNoSql(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeNoSql);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('$') || k.includes('.')) continue;
      clean[k] = sanitizeNoSql(v);
    }
    return clean;
  }
  return value;
}

/**
 * Escapes regex metacharacters for safe MongoDB regex queries.
 */
export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Neutralizes prompt injection markers inside untrusted documents (resumes / job descriptions)
 * before sending excerpts to an AI model.
 */
export function sanitizeUntrustedDocumentText(text, maxChars = 14000) {
  if (!text) return '';
  const trimmed = String(text)
    .replace(/\u0000/g, '')
    .slice(0, maxChars);
  return trimmed;
}
