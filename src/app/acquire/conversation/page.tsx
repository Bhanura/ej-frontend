'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser, streamSSE, apiGet } from '@/lib/api';

interface Message {
  role: 'user' | 'agent';
  text: string;
  id: number;
}

const BACKCHANNELS = ['Uh-huh', 'I see', 'Really?', 'Oh!', 'Yes!', 'Mmm', 'Go on', 'Tell me more'];

export default function ConversationPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const [backchannels, setBackchannels] = useState<any>(null);
  const [wordQuery, setWordQuery] = useState('');
  const [wordResult, setWordResult] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const msgIdRef = useRef(0);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);
    apiGet('/api/agents/conversation/backchannels').then(setBackchannels).catch(() => {});

    // Auto-start conversation
    setTimeout(() => sendMessage('hello'), 500);
  }, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text?: string) => {
    const msg = text || input.trim();
    if (!msg || streaming) return;

    setInput('');
    const userMsgId = ++msgIdRef.current;
    if (!text) {
      setMessages(prev => [...prev, { role: 'user', text: msg, id: userMsgId }]);
    }

    const agentMsgId = ++msgIdRef.current;
    setMessages(prev => [...prev, { role: 'agent', text: '', id: agentMsgId }]);
    setStreaming(true);

    cleanupRef.current = streamSSE(
      '/api/agents/conversation/respond',
      (chunk) => {
        setMessages(prev => prev.map(m => m.id === agentMsgId ? { ...m, text: m.text + chunk } : m));
      },
      () => { setStreaming(false); setTurnCount(t => t + 1); },
      'POST',
      { message: msg, turn_count: turnCount, history: [] }
    );
  };

  const askWordMeaning = async () => {
    if (!wordQuery.trim()) return;
    setWordResult('');
    streamSSE(
      '/api/agents/coach/explain-word',
      (chunk) => setWordResult(prev => prev + chunk),
      () => {},
      'POST',
      { word: wordQuery }
    );
  };

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={user.role === 'admin'} />
      <main className="main-content" style={{ padding: '1.5rem' }}>
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 className="page-title" style={{ fontSize: '1.8rem' }}>💬 Conversation Mode</h1>
              <p className="page-subtitle">Talk freely — your partner will NEVER correct your errors.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span className="badge badge-emerald">🔒 No Error Correction</span>
              <span className="badge badge-teal">Turn {turnCount}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.25rem', height: 'calc(100vh - 200px)' }}>
          {/* Chat */}
          <div className="chat-container">
            <div className="chat-messages">
              {messages.map((msg) => (
                <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                  {msg.role === 'agent' && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                      🤝 Conversation Partner
                    </div>
                  )}
                  {msg.text || (msg.role === 'agent' && streaming ? (
                    <div className="loading-dots">
                      <div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/>
                    </div>
                  ) : '')}
                  {msg.role === 'agent' && streaming && msg.id === Math.max(...messages.filter(m => m.role === 'agent').map(m => m.id)) && msg.text && (
                    <span className="streaming-cursor" />
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <textarea
                className="chat-input"
                placeholder={`Type in ${user.target_language}... or use backchannel cues →`}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
                }}
                rows={1}
              />
              <button className="btn btn-primary" onClick={() => sendMessage()} disabled={streaming}>
                {streaming ? '...' : 'Send'}
              </button>
            </div>
          </div>

          {/* Right Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>
            {/* Backchannel cues */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--color-text-primary)' }}>
                🎙️ Backchannel Cues
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
                Click to send — shows you're listening!
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {BACKCHANNELS.map(cue => (
                  <button key={cue} className="btn btn-ghost btn-sm"
                    onClick={() => sendMessage(cue)}
                    style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
                    {cue}
                  </button>
                ))}
              </div>
            </div>

            {/* Word meaning tool */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--color-text-primary)' }}>
                ❓ Ask About a Word
              </h4>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <input className="form-input" style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}
                  placeholder="Type a word..."
                  value={wordQuery}
                  onChange={e => setWordQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && askWordMeaning()}
                />
                <button className="btn btn-amber btn-sm" onClick={askWordMeaning}>?</button>
              </div>
              {wordResult && (
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', background: 'rgba(255,255,255,0.04)', borderRadius: '0.5rem', padding: '0.75rem', lineHeight: '1.6' }}>
                  {wordResult}
                </div>
              )}
            </div>

            {/* Repair strategies */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--color-text-primary)' }}>
                🔧 Repair Strategies
              </h4>
              {[
                "Sorry, could you say that again?",
                "I'm not sure I understand.",
                "Can you give me an example?",
                "What do you mean by that?"
              ].map(s => (
                <button key={s} className="btn btn-ghost btn-sm"
                  onClick={() => sendMessage(s)}
                  style={{ fontSize: '0.78rem', padding: '5px 10px', marginBottom: '0.4rem', width: '100%', justifyContent: 'flex-start' }}>
                  "{s}"
                </button>
              ))}
            </div>

            {/* No correction reminder */}
            <div style={{ padding: '0.75rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '0.75rem', fontSize: '0.75rem', color: 'var(--color-emerald-400)' }}>
              ✅ Your partner will never correct your grammar, pronunciation, or word choice.
              Focus on communicating your ideas!
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
