'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser, apiGet, streamSSE } from '@/lib/api';

const WARNING_MESSAGE = `⚠️ Monitor Warning

You are currently in Conversation Mode.

Using the Grammar Editor during active conversation may interfere with your fluency.

Krashen's research shows: Thinking about grammar rules while speaking creates a "hesitant style" that interrupts natural communication.

Recommendation: Finish your conversation first, then visit the Language Lab to explore grammar as a subject.`;

export default function LanguageLabPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);
    apiGet('/api/agents/grammar/topics').then(setTopics).catch(() => {});
  }, [router]);

  const loadTopic = (key: string) => {
    if (!acknowledged) {
      setShowWarning(true);
      return;
    }
    setActiveTopic(key);
    setContent('');
    setLoading(true);
    streamSSE(
      `/api/agents/grammar/explain/${key}`,
      (chunk) => setContent(prev => prev + chunk),
      () => setLoading(false),
      'GET'
    );
  };

  const acknowledgeWarning = () => {
    setAcknowledged(true);
    setShowWarning(false);
  };

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={user.role === 'admin'} />
      <main className="main-content">
        {/* Warning Modal */}
        {showWarning && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
          }}>
            <div className="glass-card" style={{ maxWidth: '480px', padding: '2rem' }}>
              <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
                <span>⚠️</span>
                <div style={{ whiteSpace: 'pre-line', fontSize: '0.9rem' }}>
                  {WARNING_MESSAGE}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn btn-primary" onClick={acknowledgeWarning}>
                  Proceed to Language Lab
                </button>
                <button className="btn btn-ghost" onClick={() => setShowWarning(false)}>
                  Return to Conversation
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 className="page-title">🔬 Language Lab</h1>
              <p className="page-subtitle">
                Grammar explored as a fascinating intellectual subject — never as correction or drills.
                This is the Grammar Monitor — peripheral, not primary.
              </p>
            </div>
            <span className="badge badge-amber">⚠️ Not an Acquisition Mode</span>
          </div>
        </div>

        <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
          <span>🎛️</span>
          <div>
            <strong>Grammar Monitor Mode</strong> — Knowledge gained here serves as an <em>editor</em>, not a driver of fluency.
            Use it after conversations, never during them. (Krashen, p.16)
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '1.5rem' }}>
          {/* Topic list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
              Grammar Topics
            </h3>
            {topics.map(t => (
              <button key={t.key}
                className={`glass-card`}
                onClick={() => loadTopic(t.key)}
                style={{
                  padding: '1rem 1.25rem', textAlign: 'left', width: '100%', cursor: 'pointer',
                  border: activeTopic === t.key ? '1px solid rgba(245,158,11,0.3)' : '1px solid var(--color-border)',
                  background: activeTopic === t.key ? 'rgba(245,158,11,0.06)' : undefined,
                  transition: 'all 0.2s'
                }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
                  {t.title}
                </div>
                <span className={`badge badge-${t.level.includes('early') ? 'emerald' : t.level.includes('late') ? 'rose' : 'amber'}`}
                  style={{ fontSize: '0.65rem' }}>
                  {t.level}
                </span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="glass-card" style={{ padding: '2rem', minHeight: '500px' }}>
            {!activeTopic && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: '1rem', opacity: 0.5 }}>
                <span style={{ fontSize: '3rem' }}>🔬</span>
                <p style={{ textAlign: 'center' }}>Select a grammar topic to explore it as subject matter</p>
              </div>
            )}
            {loading && (
              <div className="loading-dots" style={{ padding: '3rem' }}>
                <div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/>
              </div>
            )}
            {content && (
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.85', fontSize: '0.95rem', color: 'var(--color-text-primary)' }}
                dangerouslySetInnerHTML={{ __html: content
                  .replace(/##\s(.+)/g, '<h3 style="margin: 1.5rem 0 0.75rem; font-size: 1.3rem; color: var(--color-text-primary)">$1</h3>')
                  .replace(/###\s(.+)/g, '<h4 style="margin: 1.25rem 0 0.5rem; font-size: 1.05rem; color: var(--color-amber-300)">$1</h4>')
                  .replace(/\*\*(.+?)\*\*/g, '<strong style="color: var(--color-text-primary)">$1</strong>')
                  .replace(/\*(.+?)\*/g, '<em style="color: var(--color-text-secondary)">$1</em>')
                  .replace(/- (.+)/g, '<div style="padding: 0.35rem 0 0.35rem 1rem; border-left: 2px solid rgba(245,158,11,0.3); margin: 0.4rem 0; color: var(--color-amber-300)">$1</div>')
                }}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
