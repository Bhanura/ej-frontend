'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import styles from './landing.module.css';

const FEATURES = [
  {
    icon: '🧠',
    title: 'Comprehensible Input',
    desc: 'Stories and content tuned exactly to your current level — just beyond what you know (i+1).',
    color: 'teal',
  },
  {
    icon: '🤝',
    title: 'Sympathetic Conversation Partner',
    desc: 'Practice with an AI that never corrects your errors — it only understands and responds.',
    color: 'violet',
  },
  {
    icon: '🗺️',
    title: 'Conversation Strategist',
    desc: 'Learn back-channel cues, repair strategies, and topic control to maintain any conversation.',
    color: 'amber',
  },
  {
    icon: '🔬',
    title: 'Language Lab',
    desc: 'Explore grammar as a fascinating subject — not as drills. Understand the "why" behind language.',
    color: 'rose',
  },
];

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Japanese', 'Mandarin', 'Arabic', 'Hindi', 'Tamil', 'Portuguese', 'Italian', 'Korean', 'Sinhala'];

const PRINCIPLES = [
  { num: '01', title: 'No Red Errors', desc: 'We never mark your mistakes. Errors are milestones, not failures.' },
  { num: '02', title: 'No Timers', desc: 'Acquisition happens at your pace. Pressure kills language acquisition.' },
  { num: '03', title: 'No Leaderboards', desc: 'Your journey is personal. We measure growth, not competition.' },
  { num: '04', title: 'Silent Period Respected', desc: 'You can listen and comprehend without producing a single word.' },
];

export default function LandingPage() {
  const [activeLang, setActiveLang] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLang(prev => (prev + 1) % LANGUAGES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="page-wrapper">
      {/* Background Orbs */}
      <div className="bg-orbs">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        <div className="container">
          <div className={styles.navInner}>
            <div className={styles.navLogo}>
              <div className="logo-mark">EJ</div>
              <div className="logo-text">
                <span className="logo-brand">English With Jothi</span>
                <span className="logo-tagline">AI Acquisition Platform</span>
              </div>
            </div>
            <div className={styles.navLinks}>
              <Link href="#how-it-works" className={styles.navLink}>How It Works</Link>
              <Link href="#features" className={styles.navLink}>Features</Link>
              <Link href="#principles" className={styles.navLink}>Our Principles</Link>
              <Link href="/auth/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link href="/auth/register" className="btn btn-primary btn-sm">Start Free</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <div className={styles.heroEyebrow}>
              <span className="badge badge-teal">✨ Powered by Krashen's Acquisition Theory</span>
            </div>
            <h1 className={styles.heroTitle}>
              Don't <span className={styles.highlight}>Learn</span> a Language.{' '}
              <span className={styles.gradientText}>Acquire</span> It.
            </h1>
            <p className={styles.heroDesc}>
              EJ is the first AI platform built entirely on the science of natural language acquisition.
              No grammar drills. No memorization. Just meaningful input that your brain absorbs effortlessly.
            </p>

            <div className={styles.langTicker}>
              <span className={styles.langTickerLabel}>Acquiring</span>
              <span className={styles.langTickerWord} key={activeLang}>
                {LANGUAGES[activeLang]}
              </span>
              <span className={styles.langTickerLabel}>right now</span>
            </div>

            <div className={styles.heroCTA}>
              <Link href="/auth/register" className="btn btn-primary btn-lg animate-pulse-glow">
                Begin Your Acquisition Journey
              </Link>
              <Link href="/auth/login" className="btn btn-secondary btn-lg">
                Sign In
              </Link>
            </div>

            <div className={styles.heroStats}>
              <div className={styles.heroStat}>
                <span className={styles.heroStatNum}>40+</span>
                <span className={styles.heroStatLabel}>Languages</span>
              </div>
              <div className={styles.heroStatDivider} />
              <div className={styles.heroStat}>
                <span className={styles.heroStatNum}>4</span>
                <span className={styles.heroStatLabel}>AI Agents</span>
              </div>
              <div className={styles.heroStatDivider} />
              <div className={styles.heroStat}>
                <span className={styles.heroStatNum}>0</span>
                <span className={styles.heroStatLabel}>Grammar Drills</span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className={styles.heroVisual}>
            <div className={styles.heroCard}>
              <div className={styles.heroCardHeader}>
                <div className={styles.heroCardDot} style={{ background: '#ef4444' }} />
                <div className={styles.heroCardDot} style={{ background: '#f59e0b' }} />
                <div className={styles.heroCardDot} style={{ background: '#10b981' }} />
                <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  Comprehensible Input Agent
                </span>
              </div>
              <div className={styles.heroCardContent}>
                <div className={styles.agentMessage}>
                  <div className={styles.agentAvatar}>🧠</div>
                  <div className={styles.agentText}>
                    Maria goes to the market every morning. The market is big and colorful.
                    She sees many things — fruits, vegetables, and flowers...
                    <span className="streaming-cursor" />
                  </div>
                </div>
              </div>
              <div className={styles.heroCardFooter}>
                <span className="badge badge-teal">Level: Beginner (i+1)</span>
                <span className="badge badge-emerald">No Error Correction ✓</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>How <span className={styles.gradientText}>Acquisition</span> Works</h2>
            <p>Based on Dr. Stephen Krashen's five hypotheses — the most research-backed theory of language acquisition.</p>
          </div>
          <div className={styles.hypothesisGrid}>
            {[
              { name: 'The Acquisition-Learning Hypothesis', icon: '🧬', desc: 'Fluency comes from subconscious acquisition, not conscious learning. EJ builds an acquisition environment.' },
              { name: 'The Natural Order Hypothesis', icon: '📊', desc: 'Language structures are acquired in a predictable sequence. EJ tracks your Natural Order progress.' },
              { name: 'The Monitor Hypothesis', icon: '🎛️', desc: 'Grammar knowledge serves only as an editor. EJ offers a Grammar Lab — separate from acquisition.' },
              { name: 'The Input Hypothesis (i+1)', icon: '🎯', desc: 'Comprehensible input just beyond your level drives acquisition. All content is calibrated to your i+1.' },
              { name: 'The Affective Filter Hypothesis', icon: '🛡️', desc: 'Anxiety blocks acquisition. EJ\'s entire design — no timers, no red errors, no leaderboards — keeps your filter low.' },
            ].map((h, i) => (
              <div key={i} className={`glass-card ${styles.hypothesisCard}`} style={{ animationDelay: `${i * 0.1}s` }}>
                <span className={styles.hypothesisIcon}>{h.icon}</span>
                <h4>{h.name}</h4>
                <p>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Four <span className={styles.gradientText}>AI Agents</span></h2>
            <p>Each agent is purpose-built with specific rules derived from Krashen's theoretical framework.</p>
          </div>
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {FEATURES.map((f, i) => (
              <div key={i} className={`glass-card ${styles.featureCard}`}>
                <div className={`${styles.featureIcon} ${styles[`icon-${f.color}`]}`}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section id="principles" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Our <span className={styles.gradientText}>Principles</span></h2>
            <p>What we deliberately chose NOT to build — because it raises the Affective Filter.</p>
          </div>
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {PRINCIPLES.map((p, i) => (
              <div key={i} className={`glass-card ${styles.principleCard}`}>
                <span className={styles.principleNum}>{p.num}</span>
                <h4>{p.title}</h4>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaCard}>
            <h2>Ready to Acquire a Language?</h2>
            <p>Join thousands who are acquiring naturally — without drills, without stress.</p>
            <Link href="/auth/register" className="btn btn-amber btn-lg">
              Start Acquiring Today — It's Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerInner}>
            <div className={styles.navLogo}>
              <div className="logo-mark">EJ</div>
              <div className="logo-text">
                <span className="logo-brand">English With Jothi</span>
                <span className="logo-tagline">AI Acquisition Platform</span>
              </div>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
              Built on Krashen's Five Hypotheses • No Drills • No Timers • No Fear
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
