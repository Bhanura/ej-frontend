'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiPost } from '@/lib/api';
import styles from '../auth.module.css';

const LANGUAGES = [
  'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati',
  'English', 'Spanish', 'French', 'German', 'Mandarin', 'Japanese', 'Korean', 'Arabic',
  'Portuguese', 'Italian', 'Russian', 'Dutch', 'Turkish', 'Swahili', 'Yoruba', 'Zulu',
  'Indonesian', 'Malay', 'Thai', 'Vietnamese', 'Polish', 'Ukrainian', 'Greek', 'Hebrew',
  'Persian', 'Urdu', 'Punjabi', 'Amharic', 'Hausa', 'Romanian', 'Hungarian', 'Czech', 'Sinhala'
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    native_language: 'Tamil',
    target_language: 'English',
    motivation_statement: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleStep1 = () => {
    if (!form.name || !form.email || !form.password) { setError('Please fill all fields'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setError(''); setStep(2);
  };

  const handleRegister = async () => {
    if (!form.native_language || !form.target_language) { setError('Please select both languages'); return; }
    if (form.native_language === form.target_language) { setError('Native and target languages must be different'); return; }
    setLoading(true); setError('');
    try {
      const data = await apiPost('/api/auth/register', form);
      localStorage.setItem('ej_token', data.access_token);
      localStorage.setItem('ej_user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className="bg-orbs">
        <div className="bg-orb bg-orb-1" /><div className="bg-orb bg-orb-2" />
      </div>

      <div className={styles.authCard}>
        {/* Logo */}
        <div className={styles.authLogo}>
          <div className="logo-mark">EJ</div>
          <div className="logo-text">
            <span className="logo-brand">English With Jothi</span>
            <span className="logo-tagline">AI Acquisition Platform</span>
          </div>
        </div>

        {/* Progress */}
        <div className={styles.stepIndicator}>
          {[1, 2, 3].map(s => (
            <div key={s} className={`${styles.step} ${step >= s ? styles.stepActive : ''}`}>
              <div className={styles.stepDot}>{step > s ? '✓' : s}</div>
              <span>{s === 1 ? 'Account' : s === 2 ? 'Languages' : 'Motivation'}</span>
            </div>
          ))}
        </div>

        <h2 className={styles.authTitle}>
          {step === 1 ? 'Create Your Account' : step === 2 ? 'Your Language Journey' : 'What Motivates You?'}
        </h2>
        <p className={styles.authSubtitle}>
          {step === 1 ? 'Join the EJ acquisition community'
            : step === 2 ? 'Tell us your native language and the language you want to acquire'
            : 'Help us personalize your experience (optional)'}
        </p>

        {error && <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>⚠️ {error}</div>}

        {step === 1 && (
          <div className={styles.authForm}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" id="reg-name" placeholder="Your name" value={form.name}
                onChange={e => update('name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" id="reg-email" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => update('email', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" id="reg-password" type="password" placeholder="Min 6 characters"
                value={form.password} onChange={e => update('password', e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleStep1}>Continue →</button>
          </div>
        )}

        {step === 2 && (
          <div className={styles.authForm}>
            <div className="form-group">
              <label className="form-label">🏠 My Native Language (I already speak this)</label>
              <select className="form-select" id="native-lang" value={form.native_language}
                onChange={e => update('native_language', e.target.value)}>
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">🎯 I Want to Acquire (my target language)</label>
              <select className="form-select" id="target-lang" value={form.target_language}
                onChange={e => update('target_language', e.target.value)}>
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className={styles.langPreview}>
              <span>Acquisition Path:</span>
              <strong>{form.native_language}</strong>
              <span>→</span>
              <strong style={{ color: 'var(--color-teal-300)' }}>{form.target_language}</strong>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setError(''); setStep(3); }}>Continue →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className={styles.authForm}>
            <div className="form-group">
              <label className="form-label">Why do you want to acquire {form.target_language}?</label>
              <textarea className="form-textarea" id="motivation" rows={3}
                placeholder={`e.g., "I want to connect with ${form.target_language}-speaking friends and culture..."`}
                value={form.motivation_statement}
                onChange={e => update('motivation_statement', e.target.value)} />
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                This is stored in your affective profile to help personalize your acquisition journey.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleRegister} disabled={loading}>
                {loading ? 'Creating account...' : '🚀 Begin Acquisition'}
              </button>
            </div>
          </div>
        )}

        <p className={styles.authFooter}>
          Already have an account? <Link href="/auth/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
