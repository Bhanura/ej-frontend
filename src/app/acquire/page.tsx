'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser, streamSSE } from '@/lib/api';

const CONTENT_TYPES = [
  { id: 'story', label: '📖 Story', desc: 'Narrative stories calibrated to your level' },
  { id: 'subject_matter', label: '🔬 Subject Matter', desc: 'Interesting topics in the target language' },
];

const TOPICS = ['science', 'culture', 'history', 'technology', 'nature'];

export default function AcquirePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [contentType, setContentType] = useState('story');
  const [topic, setTopic] = useState('culture');
  const [streaming, setStreaming] = useState(false);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);
  }, [router]);

  const startStream = () => {
    if (streaming) return;
    setText('');
    setDone(false);
    setStreaming(true);

    const url = `/api/agents/input/stream?content_type=${contentType}${contentType === 'subject_matter' ? `&topic=${topic}` : ''}`;
    cleanupRef.current = streamSSE(
      url,
      (chunk) => setText(prev => prev + chunk),
      () => { setStreaming(false); setDone(true); },
      'GET'
    );
  };

  const stopStream = () => {
    cleanupRef.current?.();
    setStreaming(false);
  };

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={user.role === 'admin'} />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">📖 Comprehensible Input</h1>
          <p className="page-subtitle">
            Receive content calibrated to your i+1 level — just beyond your current competence.
            Focus on the <em>meaning</em>, not the form.
          </p>
        </div>

        <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
          <span>🧠</span>
          <div>
            <strong>Provider Agent Active</strong> — This agent is programmed to focus exclusively
            on meaningful messages. It follows <strong>no grammatical syllabus</strong>.
            Your level: <span className="badge badge-teal" style={{ fontSize: '0.75rem' }}>{user.i_level || 'beginner'}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Content Settings</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, minWidth: '180px' }}>
              <label className="form-label">Content Type</label>
              <select className="form-select" value={contentType} onChange={e => setContentType(e.target.value)}>
                {CONTENT_TYPES.map(ct => <option key={ct.id} value={ct.id}>{ct.label}</option>)}
              </select>
            </div>
            {contentType === 'subject_matter' && (
              <div className="form-group" style={{ flex: 1, minWidth: '140px' }}>
                <label className="form-label">Topic</label>
                <select className="form-select" value={topic} onChange={e => setTopic(e.target.value)}>
                  {TOPICS.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
            )}
            <button
              className={`btn ${streaming ? 'btn-ghost' : 'btn-primary'}`}
              onClick={streaming ? stopStream : startStream}
            >
              {streaming ? '⏹ Stop' : '▶ Start Reading'}
            </button>
          </div>
        </div>

        {/* Reading Area */}
        <div className="glass-card" style={{ padding: '2rem', minHeight: '400px' }}>
          {!text && !streaming && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', gap: '1rem', opacity: 0.5 }}>
              <span style={{ fontSize: '3rem' }}>📖</span>
              <p style={{ textAlign: 'center', fontSize: '1rem' }}>
                Press "Start Reading" to receive your comprehensible input.
                <br />
                <small>Content will be streamed at a comfortable reading pace.</small>
              </p>
            </div>
          )}

          {streaming && !text && (
            <div className="loading-dots" style={{ padding: '2rem' }}>
              <div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/>
            </div>
          )}

          {text && (
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.9', fontSize: '1.05rem', color: 'var(--color-text-primary)' }}>
              {text}
              {streaming && <span className="streaming-cursor" />}
            </div>
          )}

          {done && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', borderTop: '1px solid var(--color-border)' }}>
              <div className="alert alert-success">
                <span>✅</span>
                <div>
                  Input delivered. Did you understand the message? That's what matters.
                  You can read again for a different story, or switch to Conversation Mode.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" onClick={startStream}>Next Story</button>
                <a href="/acquire/conversation" className="btn btn-secondary">Try Conversation →</a>
              </div>
            </div>
          )}
        </div>

        {/* No-correction reminder */}
        <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0.75rem', fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', gap: '0.5rem' }}>
          <span>🔒</span>
          <span>No error correction in this mode. Read for meaning, not form.</span>
        </div>
      </main>
    </div>
  );
}
