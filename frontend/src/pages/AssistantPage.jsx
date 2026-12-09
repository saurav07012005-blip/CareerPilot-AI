import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Bot, Copy, Plus, RefreshCw, Send, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, ConfirmDialog, StatusBanner } from '../components/UI.jsx';

const SUGGESTED_PROMPTS = [
  'How should I structure my B.Tech final-year project bullet points for SDE roles?',
  'What topics should I prioritize for a backend engineering internship interview?',
  'How do I answer "Tell me about a challenging bug you fixed" using STAR?'
];

export function AssistantPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [active, setActive] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [renameText, setRenameText] = useState('');
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const loadSessions = async () => {
    try {
      const res = await api.get('/chats?limit=30');
      const list = res.data || [];
      setSessions(list);
      if (chatId) {
        const sRes = await api.get(`/chats/${chatId}`);
        setActive(sRes.data.session);
      } else if (list.length > 0 && !active) {
        const sRes = await api.get(`/chats/${list[0]._id}`);
        setActive(sRes.data.session);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadSessions();
  }, [chatId]);

  const handleNewChat = async () => {
    setError('');
    try {
      const res = await api.post('/chats', { title: 'New Career Chat', useProfileContext: true });
      const created = res.data.session;
      setActive(created);
      setSessions((prev) => [{ _id: created._id, title: created.title, messageCount: 0 }, ...prev]);
      navigate(`/app/assistant/${created._id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSend = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content) return;
    setError('');
    setSending(true);
    try {
      let sessionId = active?._id;
      if (!sessionId) {
        const createdRes = await api.post('/chats', { title: content.slice(0, 45), useProfileContext: true });
        sessionId = createdRes.data.session._id;
      }
      const res = await api.post(`/chats/${sessionId}/messages`, { content });
      setActive(res.data.session);
      setInput('');
      await loadSessions();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleRegenerate = async () => {
    if (!active) return;
    setSending(true);
    try {
      const res = await api.post(`/chats/${active._id}/regenerate`, {});
      setActive(res.data.session);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleToggleContext = async () => {
    if (!active) return;
    try {
      const res = await api.patch(`/chats/${active._id}`, { useProfileContext: !active.useProfileContext });
      setActive(res.data.session);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    if (!renamingId || !renameText.trim()) return;
    try {
      const res = await api.patch(`/chats/${renamingId}`, { title: renameText.trim() });
      if (active?._id === renamingId) setActive(res.data.session);
      setRenamingId(null);
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/chats/${deleteId}`);
      setDeleteId(null);
      if (active?._id === deleteId) setActive(null);
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 h-[calc(100vh-140px)] min-h-[550px]">
      {/* Sidebar History */}
      <div className="lg:col-span-4 cp-card p-4 flex flex-col gap-3 overflow-hidden">
        <button type="button" onClick={handleNewChat} className="cp-btn-primary w-full text-xs">
          <Plus className="h-4 w-4" /> New Career Chat
        </button>
        <div className="flex-1 overflow-y-auto space-y-1.5">
          {sessions.map((s) => (
            <div
              key={s._id}
              onClick={() => navigate(`/app/assistant/${s._id}`)}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs cursor-pointer transition ${
                active?._id === s._id ? 'bg-indigo-600/20 border border-indigo-500/30 text-white' : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              {renamingId === s._id ? (
                <form onSubmit={handleRenameSubmit} onClick={(e) => e.stopPropagation()} className="flex gap-1 w-full">
                  <input
                    className="cp-input py-1 text-xs"
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" className="cp-btn-primary py-1 px-2 text-[11px]">OK</button>
                </form>
              ) : (
                <>
                  <span className="truncate font-medium">{s.title}</span>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenamingId(s._id);
                        setRenameText(s.title);
                      }}
                      className="text-slate-500 hover:text-indigo-300 text-[11px]"
                      title="Rename chat"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(s._id);
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="lg:col-span-8 cp-card p-4 flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-indigo-400" />
            <span className="font-display font-bold text-white text-sm">{active?.title || 'CareerPilot Career Assistant'}</span>
          </div>
          {active && (
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
              <input type="checkbox" checked={active.useProfileContext} onChange={handleToggleContext} />
              Share Profile Context
            </label>
          )}
        </div>

        {error && <div className="mt-3"><StatusBanner type="error" message={error} /></div>}

        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {(!active || active.messages?.length === 0) && (
            <div className="space-y-4 text-center py-8">
              <p className="text-sm text-slate-400">Ask career, resume, DSA, or interview questions. Responses never guarantee hiring outcomes.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button key={p} type="button" onClick={() => handleSend(p)} className="cp-btn-secondary text-xs text-left">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {active?.messages?.map((m) => (
            <div key={m.messageId} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-2 ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-800 bg-slate-950/80 text-slate-200'
                }`}
              >
                {m.role === 'assistant' && m.source === 'unavailable' && (
                  <Badge tone="amber">AI Unavailable — Offline Guidance</Badge>
                )}
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
                {m.role === 'assistant' && (
                  <div className="flex gap-3 pt-1 text-[11px] text-slate-400">
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(m.content)}
                      className="hover:text-white flex items-center gap-1"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      disabled={sending}
                      className="hover:text-white flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" /> Regenerate
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-slate-800 pt-3 flex gap-2"
        >
          <input
            className="cp-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about resume improvements, interview prep, or study priorities..."
            disabled={sending}
          />
          <button type="submit" disabled={sending || !input.trim()} className="cp-btn-primary shrink-0">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Chat Session"
        description="This permanently removes this chat history."
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
