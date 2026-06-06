'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiPost } from '@/lib/api';
import styles from '../auth.module.css';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!form.email || !form.password) { setError('Please enter email and password'); return; }
    setLoading(true); setError('');
    try {
      const data = await apiPost('/api/auth/login', form);
      localStorage.setItem('ej_token', data.access_token);
      localStorage.setItem('ej_user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message || 'Login failed');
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
        <div className={styles.authLogo}>
          <div className="logo-mark">EJ</div>
          <div className="logo-text">
            <span className="logo-brand">English With Jothi</span>
            <span className="logo-tagline">AI Acquisition Platform</span>
          </div>
        </div>

        <h2 className={styles.authTitle}>Welcome Back</h2>
        <p className={styles.authSubtitle}>Continue your acquisition journey</p>

        {error && <div className="alert alert-warning">⚠️ {error}</div>}

        <div className={styles.authForm}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" id="login-email" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" id="login-password" type="password" placeholder="Your password"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>
          <button className="btn btn-primary" id="login-btn"
            style={{ width: '100%', justifyContent: 'center' }} onClick={handleLogin} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div className={styles.demoCredentials}>
            <p>Demo Admin: <code>admin@ej.com</code> / <code>admin123</code></p>
          </div>
        </div>

        <p className={styles.authFooter}>
          Don't have an account? <Link href="/auth/register">Start free</Link>
        </p>
      </div>
    </div>
  );
}
