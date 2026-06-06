'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import { apiGet, getUser } from '@/lib/api';

const AGENT_CARDS = [
  {
    href: '/acquire',
    icon: '📖',
    title: 'Comprehensible Input',
    desc: 'Receive a story calibrated to your i+1 level.',
    color: 'teal',
    badge: 'Provider Agent',
  },
  {
    href: '/acquire/conversation',
    icon: '💬',
    title: 'Conversation Partner',
    desc: 'Practice with a sympathetic, error-free interlocutor.',
    color: 'violet',
    badge: 'Interactor Agent',
  },
  {
    href: '/coach',
    icon: '🗺️',
    title: 'Conversation Coach',
    desc: 'Learn strategies to maintain any conversation.',
    color: 'amber',
    badge: 'Strategist Agent',
  },
  {
    href: '/language-lab',
    icon: '🔬',
    title: 'Language Lab',
    desc: 'Explore grammar as an intellectual subject.',
    color: 'rose',
    badge: 'Editor Agent',
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [morphemeChart, setMorphemeChart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);

    apiGet('/api/profile/morpheme-chart')
      .then(data => setMorphemeChart(data.chart || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const overallProgress = morphemeChart.length
    ? (morphemeChart.reduce((sum, m) => sum + m.progress, 0) / morphemeChart.length) * 100
    : 0;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={isAdmin} />
      <main className="main-content">
        <div className="bg-orbs">
          <div className="bg-orb bg-orb-1" style={{ opacity: 0.06 }} />
        </div>

        {/* Header */}
        <div className="page-header" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 className="page-title">Welcome back, {user.name?.split(' ')[0]}! 👋</h1>
              <p className="page-subtitle">
                Your {user.target_language} acquisition journey continues.
                {' '}<span className="badge badge-teal">{user.i_level?.replace('_', ' ') || 'Beginner'}</span>
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span className="badge badge-violet">🏠 {user.native_language}</span>
              <span>→</span>
              <span className="badge badge-teal">🎯 {user.target_language}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: '2rem', position: 'relative', zIndex: 1 }}>
          {[
            { label: 'Sessions', value: user.total_sessions || 0, color: 'var(--color-teal-400)', icon: '🎯' },
            { label: 'Input Minutes', value: Math.round(user.total_input_minutes || 0), color: 'var(--color-violet-400)', icon: '⏱️' },
            { label: 'Morphemes', value: `${morphemeChart.filter(m => m.progress >= 0.7).length}/${morphemeChart.length}`, color: 'var(--color-amber-400)', icon: '📊' },
            { label: 'Progress', value: `${Math.round(overallProgress)}%`, color: 'var(--color-emerald-400)', icon: '🚀' },
          ].map((stat, i) => (
            <div key={i} className="stat-card">
              <span style={{ fontSize: '1.5rem' }}>{stat.icon}</span>
              <div className="stat-number" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Agent Entry Cards */}
        <h2 style={{ marginBottom: '1.25rem', fontSize: '1.4rem', position: 'relative', zIndex: 1 }}>
          Choose Your Acquisition Mode
        </h2>
        <div className="grid-2" style={{ marginBottom: '2rem', position: 'relative', zIndex: 1 }}>
          {AGENT_CARDS.map((card, i) => (
            <Link key={i} href={card.href} style={{ textDecoration: 'none' }}>
              <div className={`glass-card`} style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer', height: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '2.5rem' }}>{card.icon}</span>
                  <span className={`badge badge-${card.color === 'teal' ? 'teal' : card.color === 'violet' ? 'violet' : card.color === 'amber' ? 'amber' : 'rose'}`}>
                    {card.badge}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--color-text-primary)' }}>{card.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>{card.desc}</p>
                <div style={{ color: 'var(--color-teal-400)', fontSize: '0.875rem', fontWeight: 600, marginTop: 'auto' }}>
                  Enter → 
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Morpheme Progress Chart */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.4rem' }}>Natural Order Progress</h2>
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            {loading ? (
              <div className="loading-dots"><div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {morphemeChart.map((item, i) => (
                  <div key={i} className="morpheme-item">
                    <div className="morpheme-order">{item.order}</div>
                    <div className="morpheme-info">
                      <div className="morpheme-label">{item.label}</div>
                      <div className="morpheme-example">{item.example}</div>
                    </div>
                    <span className={`badge badge-${item.acquisition_stage.includes('Early') ? 'emerald' : item.acquisition_stage.includes('Late') ? 'rose' : 'amber'} morpheme-stage`}>
                      {item.acquisition_stage}
                    </span>
                    <div style={{ width: '120px' }}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${(item.progress || 0) * 100}%` }} />
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px', textAlign: 'right' }}>
                        {Math.round((item.progress || 0) * 100)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Affective Filter Reminder */}
        <div className="alert alert-info" style={{ marginTop: '1.5rem', position: 'relative', zIndex: 1 }}>
          <span>🛡️</span>
          <div>
            <strong>Affective Filter: LOW</strong> — Your acquisition environment is anxiety-free.
            No error correction, no timers, no competitive pressure. Just natural acquisition.
          </div>
        </div>
      </main>
    </div>
  );
}
