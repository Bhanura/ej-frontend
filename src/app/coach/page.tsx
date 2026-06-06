'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser, apiGet, streamSSE } from '@/lib/api';

const STRATEGY_AREAS = [
  { key: 'keep_talking', icon: '💬', label: 'Keep Talking', desc: 'Backchannels, fillers, and flow strategies' },
  { key: 'topic_control', icon: '🎯', label: 'Topic Control', desc: 'Redirect and extend conversations' },
  { key: 'comprehension', icon: '🔍', label: 'Comprehension Checks', desc: 'Verify your understanding' },
];

export default function CoachPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeArea, setActiveArea] = useState('keep_talking');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [wordQuery, setWordQuery] = useState('');
  const [wordResult, setWordResult] = useState('');
  const [wordLoading, setWordLoading] = useState(false);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);
    loadStrategy('keep_talking');
  }, [router]);

  const loadStrategy = (area: string) => {
    setActiveArea(area);
    setContent('');
    setLoading(true);
    streamSSE(
      `/api/agents/coach/strategy/${area}`,
      (chunk) => setContent(prev => prev + chunk),
      () => setLoading(false),
      'GET'
    );
  };

  const explainWord = () => {
    if (!wordQuery.trim()) return;
    setWordResult('');
    setWordLoading(true);
    streamSSE(
      '/api/agents/coach/explain-word',
      (chunk) => setWordResult(prev => prev + chunk),
      () => setWordLoading(false),
      'POST',
      { word: wordQuery }
    );
  };

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={user.role === 'admin'} />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">🗺️ Conversation Coach</h1>
          <p className="page-subtitle">
            Learn strategies that real speakers use to maintain conversation — regardless of their level.
            These are natural communicative behaviors, not grammar rules.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '1.5rem' }}>
          {/* Strategy selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
              Strategy Areas
            </h3>
            {STRATEGY_AREAS.map(area => (
              <button
                key={area.key}
                className={`glass-card ${activeArea === area.key ? 'nav-item active' : 'nav-item'}`}
                onClick={() => loadStrategy(area.key)}
                style={{ padding: '1rem 1.25rem', textAlign: 'left', width: '100%', border: activeArea === area.key ? '1px solid rgba(20,184,166,0.3)' : undefined }}
              >
                <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>{area.icon}</div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{area.label}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{area.desc}</div>
              </button>
            ))}

            {/* Word explainer */}
            <div style={{ marginTop: '1rem' }}>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, marginBottom: '0.75rem' }}>
                Word Meaning
              </h3>
              <div className="glass-card" style={{ padding: '1rem' }}>
                <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                  <input className="form-input" style={{ fontSize: '0.85rem' }}
                    placeholder="Type a word..." value={wordQuery}
                    onChange={e => setWordQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && explainWord()} />
                </div>
                <button className="btn btn-amber btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={explainWord}>
                  Explain Word
                </button>
                {wordResult && (
                  <div style={{ marginTop: '0.75rem', fontSize: '0.82rem', lineHeight: '1.6', color: 'var(--color-text-secondary)', background: 'rgba(255,255,255,0.04)', borderRadius: '0.5rem', padding: '0.75rem' }}>
                    {wordResult}
                    {wordLoading && <span className="streaming-cursor" />}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content area */}
          <div className="glass-card" style={{ padding: '2rem', minHeight: '500px' }}>
            {loading ? (
              <div className="loading-dots" style={{ padding: '3rem' }}>
                <div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/>
              </div>
            ) : (
              <div style={{
                whiteSpace: 'pre-wrap', lineHeight: '1.85', fontSize: '0.95rem',
                color: 'var(--color-text-primary)'
              }}
                dangerouslySetInnerHTML={{ __html: content
                  .replace(/##\s(.+)/g, '<h3 style="margin: 1.5rem 0 0.75rem; font-size: 1.2rem; color: var(--color-text-primary)">$1</h3>')
                  .replace(/###\s(.+)/g, '<h4 style="margin: 1.25rem 0 0.5rem; font-size: 1.05rem; color: var(--color-teal-300)">$1</h4>')
                  .replace(/\*\*(.+?)\*\*/g, '<strong style="color: var(--color-text-primary)">$1</strong>')
                  .replace(/\*(.+?)\*/g, '<em style="color: var(--color-text-secondary)">$1</em>')
                  .replace(/- (.+)/g, '<div style="padding: 0.3rem 0 0.3rem 1rem; border-left: 2px solid rgba(20,184,166,0.3); margin: 0.3rem 0; color: var(--color-teal-300); font-style: italic">$1</div>')
                }}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
