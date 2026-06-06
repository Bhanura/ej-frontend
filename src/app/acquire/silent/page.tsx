'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser } from '@/lib/api';

// TPR task library — drag/click/match, NO text production required
const TPR_TASKS = [
  {
    id: 1,
    command: 'Touch the animal that runs fast',
    options: [
      { emoji: '🐢', label: 'turtle', correct: false },
      { emoji: '🐆', label: 'cheetah', correct: true },
      { emoji: '🐸', label: 'frog', correct: false },
      { emoji: '🐌', label: 'snail', correct: false },
    ]
  },
  {
    id: 2,
    command: 'Find the thing you drink',
    options: [
      { emoji: '🍎', label: 'apple', correct: false },
      { emoji: '💧', label: 'water', correct: true },
      { emoji: '📚', label: 'book', correct: false },
      { emoji: '🪑', label: 'chair', correct: false },
    ]
  },
  {
    id: 3,
    command: 'Point to the place where people sleep',
    options: [
      { emoji: '🛏️', label: 'bed', correct: true },
      { emoji: '🚗', label: 'car', correct: false },
      { emoji: '🌳', label: 'tree', correct: false },
      { emoji: '🍽️', label: 'plate', correct: false },
    ]
  },
  {
    id: 4,
    command: 'Select the thing that gives us light',
    options: [
      { emoji: '🪨', label: 'rock', correct: false },
      { emoji: '💡', label: 'lamp', correct: true },
      { emoji: '📦', label: 'box', correct: false },
      { emoji: '🧊', label: 'ice', correct: false },
    ]
  },
  {
    id: 5,
    command: 'Show me something you wear',
    options: [
      { emoji: '👟', label: 'shoe', correct: true },
      { emoji: '🍌', label: 'banana', correct: false },
      { emoji: '🔑', label: 'key', correct: false },
      { emoji: '📱', label: 'phone', correct: false },
    ]
  },
];

export default function SilentPeriodPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [taskIdx, setTaskIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    setUser(stored);
  }, [router]);

  const task = TPR_TASKS[taskIdx];

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (task.options[idx].correct) {
      setScore(s => s + 1);
    }
    setTimeout(() => {
      if (taskIdx < TPR_TASKS.length - 1) {
        setTaskIdx(i => i + 1);
        setSelected(null);
      } else {
        setCompleted(true);
      }
    }, 1200);
  };

  const restart = () => {
    setTaskIdx(0);
    setSelected(null);
    setScore(0);
    setCompleted(false);
  };

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar isAdmin={user.role === 'admin'} />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">🤫 Silent Period Mode</h1>
          <p className="page-subtitle">
            Demonstrate comprehension through <strong>action</strong>, not words.
            No speaking, no typing required — just click to show you understand.
          </p>
        </div>

        <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
          <span>🛡️</span>
          <div>
            <strong>Silent Period Respected</strong> — Krashen's research shows that learners must not be forced to produce language
            before they are ready. This mode uses <strong>Total Physical Response (TPR)</strong> — you respond with actions, not words.
          </div>
        </div>

        {!completed ? (
          <div>
            {/* Progress */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                Task {taskIdx + 1} of {TPR_TASKS.length}
              </span>
              <span className="badge badge-teal">Score: {score}/{TPR_TASKS.length}</span>
            </div>
            <div className="progress-bar" style={{ marginBottom: '2rem' }}>
              <div className="progress-fill" style={{ width: `${(taskIdx / TPR_TASKS.length) * 100}%` }} />
            </div>

            <div className="tpr-canvas">
              <div className="tpr-command">
                {task.command}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                Click the correct picture to show you understood
              </p>
              <div className="tpr-options">
                {task.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`tpr-option ${
                      selected === null ? '' :
                      opt.correct ? 'correct' :
                      selected === i ? 'incorrect' : 'incorrect'
                    }`}
                    onClick={() => handleSelect(i)}
                    role="button"
                    tabIndex={0}
                    id={`tpr-option-${i}`}
                    aria-label={opt.label}
                  >
                    <span>{opt.emoji}</span>
                    <span className="tpr-option-label">{opt.label}</span>
                    {selected !== null && opt.correct && (
                      <span style={{ color: 'var(--color-emerald-400)', fontSize: '1.2rem' }}>✓</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>
              {score === TPR_TASKS.length ? '🎉' : score >= TPR_TASKS.length * 0.7 ? '👍' : '🌱'}
            </div>
            <h2 style={{ marginBottom: '1rem' }}>Session Complete!</h2>
            <p style={{ marginBottom: '0.5rem' }}>
              You got <strong style={{ color: 'var(--color-teal-300)' }}>{score} out of {TPR_TASKS.length}</strong> correct.
            </p>
            <p style={{ marginBottom: '2rem', color: 'var(--color-text-muted)', maxWidth: '400px', margin: '0 auto 2rem' }}>
              {score >= TPR_TASKS.length * 0.8
                ? "Excellent comprehension! You're demonstrating strong passive acquisition."
                : "Keep listening and reading — passive acquisition takes time. Every session moves you forward."}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
              <button className="btn btn-primary" onClick={restart}>Try Again</button>
              <a href="/acquire" className="btn btn-secondary">Read a Story</a>
              <a href="/dashboard" className="btn btn-ghost">Dashboard</a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
