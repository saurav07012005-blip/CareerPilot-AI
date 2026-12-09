import crypto from 'node:crypto';
import { ChatSession } from '../models/ChatSession.js';
import { AIProviderError, getAIProvider } from '../providers/aiProvider.js';
import '../providers/geminiProvider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { sanitizeUntrustedDocumentText } from '../utils/sanitize.js';

const CAREER_DISCLAIMER =
  '\n\n---\n*Note: CareerPilot Assistant provides educational career guidance, not guaranteed employment, legal, or financial advice.*';

export async function listChatSessions(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const [items, total] = await Promise.all([
    ChatSession.find({ userId })
      .select('title useProfileContext updatedAt createdAt messages')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ChatSession.countDocuments({ userId })
  ]);

  const summaries = items.map((s) => ({
    _id: s._id,
    title: s.title,
    useProfileContext: s.useProfileContext,
    messageCount: s.messages?.length || 0,
    lastMessagePreview: s.messages?.length ? s.messages[s.messages.length - 1].content.slice(0, 100) : '',
    createdAt: s.createdAt,
    updatedAt: s.updatedAt
  }));

  return { items: summaries, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function createChatSession(userId, { title = 'New Career Chat', useProfileContext = true } = {}) {
  const session = await ChatSession.create({
    userId,
    title,
    useProfileContext,
    messages: []
  });
  return session.toObject();
}

export async function getChatSession(userId, sessionId) {
  const session = await ChatSession.findOne({ _id: sessionId, userId }).lean();
  if (!session) throw Errors.notFound('Chat session not found');
  return session;
}

export async function renameChatSession(userId, sessionId, { title, useProfileContext }) {
  const session = await ChatSession.findOne({ _id: sessionId, userId });
  if (!session) throw Errors.notFound('Chat session not found');
  if (title !== undefined) session.title = title;
  if (useProfileContext !== undefined) session.useProfileContext = useProfileContext;
  await session.save();
  return session.toObject();
}

export async function deleteChatSession(userId, sessionId) {
  const deleted = await ChatSession.findOneAndDelete({ _id: sessionId, userId });
  if (!deleted) throw Errors.notFound('Chat session not found');
  return { deleted: true, id: sessionId };
}

async function generateAssistantReply(user, session, userMessageText) {
  const aiProvider = getAIProvider();
  if (!aiProvider || !aiProvider.isConfigured()) {
    return {
      content:
        `Gemini AI is not currently configured on this server, so live AI chat replies are unavailable.\n\nWhile offline, you can still:\n- Run deterministic ATS scoring on your resume\n- Practice curated aptitude & coding problems\n- Track applications and build your learning roadmap.${CAREER_DISCLAIMER}`,
      source: 'unavailable',
      providerMeta: { provider: 'none', model: '' }
    };
  }

  const profileSnippet = session.useProfileContext
    ? `Student Context (permitted by user): Degree=${user.degree || 'N/A'}, Branch=${user.branch || 'N/A'}, Preferred Role=${user.preferredRole || 'N/A'}, Skills=${(user.skills || []).join(', ') || 'Not specified'}.`
    : 'Student chose not to share profile context.';

  const recentHistory = (session.messages || [])
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content.slice(0, 800)}`)
    .join('\n');

  const prompt = `You are CareerPilot Assistant, a helpful placement and career preparation mentor for college students.
RULES:
- Give concise, practical, markdown-formatted guidance on resumes, interviews, DSA/aptitude prep, and career planning.
- NEVER guarantee job placement or give legal/financial advice.
- NEVER invent user qualifications or job openings.
- ${profileSnippet}

Conversation history:
${recentHistory}

Student's new message:
${sanitizeUntrustedDocumentText(userMessageText, 3000)}`;

  try {
    const reply = await aiProvider.generateText(prompt, { maxTokens: 1200, temperature: 0.4 });
    return {
      content: `${reply.trim()}${CAREER_DISCLAIMER}`,
      source: 'ai',
      providerMeta: { provider: 'gemini', model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' }
    };
  } catch (err) {
    const reason =
      err instanceof AIProviderError
        ? err.message
        : 'AI assistant encountered an unexpected error.';
    return {
      content: `Unable to generate AI response right now (${reason}). Please retry in a moment.${CAREER_DISCLAIMER}`,
      source: 'unavailable',
      providerMeta: { provider: 'gemini', model: '' }
    };
  }
}

export async function sendChatMessage(user, sessionId, { content }) {
  const session = await ChatSession.findOne({ _id: sessionId, userId: user._id });
  if (!session) throw Errors.notFound('Chat session not found');

  const userMsg = {
    messageId: crypto.randomUUID(),
    role: 'user',
    content,
    source: 'user',
    createdAt: new Date()
  };

  session.messages.push(userMsg);
  if (session.messages.length === 1 && session.title === 'New Career Chat') {
    session.title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
  }

  const aiReply = await generateAssistantReply(user, session, content);
  const assistantMsg = {
    messageId: crypto.randomUUID(),
    role: 'assistant',
    content: aiReply.content,
    source: aiReply.source,
    providerMeta: aiReply.providerMeta,
    createdAt: new Date()
  };

  session.messages.push(assistantMsg);
  await session.save();

  return {
    session: session.toObject(),
    userMessage: userMsg,
    assistantMessage: assistantMsg
  };
}

export async function regenerateLastResponse(user, sessionId) {
  const session = await ChatSession.findOne({ _id: sessionId, userId: user._id });
  if (!session) throw Errors.notFound('Chat session not found');

  const messages = session.messages || [];
  if (messages.length === 0) {
    throw Errors.badRequest('No messages to regenerate');
  }

  if (messages[messages.length - 1].role === 'assistant') {
    session.messages.pop();
  }
  const lastUser = [...session.messages].reverse().find((m) => m.role === 'user');
  if (!lastUser) {
    throw Errors.badRequest('No user message found to regenerate from');
  }

  const aiReply = await generateAssistantReply(user, session, lastUser.content);
  const assistantMsg = {
    messageId: crypto.randomUUID(),
    role: 'assistant',
    content: aiReply.content,
    source: aiReply.source,
    providerMeta: aiReply.providerMeta,
    createdAt: new Date()
  };
  session.messages.push(assistantMsg);
  await session.save();

  return {
    session: session.toObject(),
    assistantMessage: assistantMsg
  };
}
