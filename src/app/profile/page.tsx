'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser, apiGet, apiPut } from '@/lib/api';

const LANGUAGES = [
  'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati',
  'English', 'Spanish', 'French', 'German', 'Mandarin', 'Japanese', 'Korean', 'Arabic',
  'Portuguese', 'Italian', 'Russian', 'Dutch', 'Turkish', 'Swahili', 'Indonesian',
  'Thai', 'Vietnamese', 'Polish', 'Ukrainian', 'Greek', 'Hebrew', 'Persian', 'Urdu', 'Sinhala'
];

const MONITOR_PROFILES = [
  { value: 'under_user', label: 'Under-User', desc: 'Rarely uses grammar rules — relies entirely on feel' },
  { value: 'optimal_user', label: 'Optimal User', desc: 'Uses Monitor only when it does not interfere with communication' },
  { value: 'over_user', label: 'Over-User', desc: 'Hesitant — constantly self-corrects before and during speech' },
];

const I_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'elementary', label: 'Elementary' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'upper_intermediate', label: 'Upper Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [morphemeChart, setMorphemeChart] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', native_language: '', target_language: '', motivation_statement: '', monitor_profile: 'optimal_user' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);
    setForm({
      name: stored.name || '',
      native_language: stored.native_language || 'Tamil',
      target_language: stored.target_language || 'English',
      motivation_statement: stored.motivation_statement || '',
      monitor_profile: stored.monitor_profile || 'optimal_user',
    });
    apiGet('/api/profile/morpheme-chart').then(data => setMorphemeChart(data.chart || [])).catch(() => {});
  }, [router]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiPut('/api/profile/', form);
      const updated = { ...user, ...form };
      localStorage.setItem('ej_user', JSON.stringify(updated));
      setUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {} finally { setSaving(false); }
  };

  if (!user) return null;

  const overallProgress = morphemeChart.length
    ? (morphemeChart.reduce((sum, m) => sum + m.progress, 0) / morphemeChart.length) * 100
    : 0;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={user.role === 'admin'} />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">👤 My Profile</h1>
          <p className="page-subtitle">Your acquisition journey settings and progress</p>
        </div>

        {saved && (
          <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
            <span>✅</span> Profile updated successfully!
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Profile Form */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem' }}>Account & Language Settings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">🏠 Native Language</label>
                <select className="form-select" value={form.native_language}
                  onChange={e => setForm(f => ({ ...f, native_language: e.target.value }))}>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">🎯 Target Language (Acquiring)</label>
                <select className="form-select" value={form.target_language}
                  onChange={e => setForm(f => ({ ...f, target_language: e.target.value }))}>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">💬 Motivation Statement</label>
                <textarea className="form-textarea" rows={3}
                  value={form.motivation_statement}
                  onChange={e => setForm(f => ({ ...f, motivation_statement: e.target.value }))}
                  placeholder="Why are you acquiring this language?" />
              </div>

              {/* Monitor Profile */}
              <div className="form-group">
                <label className="form-label">🎛️ Monitor Profile (Krashen §2.3)</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {MONITOR_PROFILES.map(mp => (
                    <label key={mp.value} style={{
                      display: 'flex', gap: '0.75rem', padding: '0.875rem 1rem',
                      background: form.monitor_profile === mp.value ? 'rgba(20,184,166,0.08)' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${form.monitor_profile === mp.value ? 'rgba(20,184,166,0.3)' : 'var(--color-border)'}`,
                      borderRadius: '0.75rem', cursor: 'pointer', transition: 'all 0.2s'
                    }}>
                      <input type="radio" name="monitor_profile" value={mp.value}
                        checked={form.monitor_profile === mp.value}
                        onChange={() => setForm(f => ({ ...f, monitor_profile: mp.value }))}
                        style={{ marginTop: '2px' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>{mp.label}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{mp.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary" onClick={handleSave} disabled={saving}
                style={{ alignSelf: 'flex-start' }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Stats */}
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem' }}>Acquisition Stats</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Sessions', value: user.total_sessions || 0 },
                  { label: 'Input Minutes', value: Math.round(user.total_input_minutes || 0) },
                  { label: 'Morphemes Acquired', value: `${morphemeChart.filter(m => m.progress >= 0.7).length}/${morphemeChart.length}` },
                  { label: 'Overall Progress', value: `${Math.round(overallProgress)}%` },
                ].map((s, i) => (
                  <div key={i} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-teal-400)', fontFamily: 'var(--font-display)' }}>{s.value}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Affective Profile */}
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem' }}>Affective Filter Status</h3>
              {[
                { label: 'Motivation', key: 'motivation', color: 'var(--color-teal-400)' },
                { label: 'Self-Confidence', key: 'self_confidence', color: 'var(--color-emerald-400)' },
                { label: 'Anxiety (lower = better)', key: 'anxiety', color: 'var(--color-amber-400)', invert: true },
              ].map((item) => {
                const val = user.affective_profile?.[item.key] ?? 0.5;
                const display = item.invert ? 1 - val : val;
                return (
                  <div key={item.key} style={{ marginBottom: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{item.label}</span>
                      <span style={{ color: item.color, fontWeight: 600 }}>{Math.round(display * 100)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${display * 100}%`, background: `linear-gradient(90deg, ${item.color}, ${item.color})` }} />
                    </div>
                  </div>
                );
              })}
              <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.75rem' }}>
                Affective filter tracking helps EJ ensure input reaches your Language Acquisition Device.
              </p>
            </div>

            {/* Morpheme Summary */}
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Natural Order Progress</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {morphemeChart.map(item => (
                  <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.82rem' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 800, flexShrink: 0 }}>
                      {item.order}
                    </div>
                    <span style={{ flex: 1, color: 'var(--color-text-secondary)' }}>{item.label}</span>
                    <div className="progress-bar" style={{ width: '80px', height: '4px' }}>
                      <div className="progress-fill" style={{ width: `${(item.progress || 0) * 100}%` }} />
                    </div>
                    <span style={{ width: '35px', textAlign: 'right', color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                      {Math.round((item.progress || 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
