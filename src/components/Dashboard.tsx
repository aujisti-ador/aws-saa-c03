'use client';
import { useState, useEffect } from 'react';
import { getAttempts, getStarred, getMissed } from '../lib/storage';

interface DomainStat {
  domain: string;
  label: string;
  weight: number;
  color: string;
  attempted: number;
  correct: number;
  total: number;
}

interface Props {
  totalQuestions: number;
  domainCounts: Record<string, number>;
}

export default function Dashboard({ totalQuestions, domainCounts }: Props) {
  const [attempts, setAttempts] = useState<ReturnType<typeof getAttempts>>([]);
  const [starred, setStarred] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setAttempts(getAttempts());
    setStarred(getStarred());
    setMissed(getMissed());
    setMounted(true);
  }, []);

  const domains: DomainStat[] = [
    { domain: 'secure',        label: 'Secure Architectures',        weight: 30, color: '#a5b4fc', attempted: 0, correct: 0, total: domainCounts['secure'] ?? 0 },
    { domain: 'resilient',     label: 'Resilient Architectures',     weight: 26, color: '#86efac', attempted: 0, correct: 0, total: domainCounts['resilient'] ?? 0 },
    { domain: 'performant',    label: 'High-Performing Architectures',weight: 24, color: '#67e8f9', attempted: 0, correct: 0, total: domainCounts['performant'] ?? 0 },
    { domain: 'cost-optimized',label: 'Cost-Optimized Architectures', weight: 20, color: '#fcd34d', attempted: 0, correct: 0, total: domainCounts['cost-optimized'] ?? 0 },
  ];

  const recentAttempts = attempts.slice(0, 5);
  const totalAttempted = attempts.length;
  const avgScore = totalAttempted > 0
    ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / totalAttempted)
    : 0;

  if (!mounted) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading progress...
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Questions', value: totalQuestions, sub: 'in the bank', color: '#ff9900' },
          { label: 'Attempts', value: totalAttempted, sub: 'sessions completed', color: '#58a6ff' },
          { label: 'Avg Score', value: totalAttempted > 0 ? `${avgScore}%` : '—', sub: 'across all sessions', color: avgScore >= 72 ? '#56d364' : avgScore > 0 ? '#e3b341' : '#8b949e' },
          { label: 'Starred', value: starred.length, sub: 'questions saved', color: '#e3b341' },
          { label: 'Missed', value: missed.length, sub: 'to drill again', color: '#f85149' },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: stat.color, lineHeight: 1.2 }}>{stat.value}</div>
            <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', marginTop: '0.25rem' }}>{stat.label}</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Domain breakdown */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem', marginTop: 0 }}>Exam Domains</h2>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {domains.map(d => (
            <div key={d.domain} className="card" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{d.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>~{d.weight}% of exam</span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>{d.total} questions</span>
                  <a href={`/quiz?domain=${d.domain}`} className="btn btn-ghost btn-sm">Practice →</a>
                </div>
              </div>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${d.weight}%`, background: d.color, opacity: 0.8 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem', marginTop: 0 }}>Quick Start</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { href: '/quiz', label: 'All Questions Quiz', icon: '🧠', desc: 'Filter by domain or difficulty', color: '#ff9900' },
            { href: '/quiz?mode=starred', label: 'Drill Starred', icon: '⭐', desc: `${starred.length} questions saved`, color: '#e3b341' },
            { href: '/quiz?mode=missed', label: 'Drill Missed', icon: '🎯', desc: `${missed.length} to revisit`, color: '#f85149' },
            { href: '/mocks', label: 'Mock Exam', icon: '⏱', desc: 'Timed, full-length', color: '#58a6ff' },
          ].map(action => (
            <a key={action.href} href={action.href} className="card" style={{ textDecoration: 'none', display: 'block' }}>
              <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{action.icon}</div>
              <div style={{ fontWeight: 700, color: action.color, marginBottom: '0.25rem' }}>{action.label}</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>{action.desc}</div>
            </a>
          ))}
        </div>
      </div>

      {/* Recent attempts */}
      {recentAttempts.length > 0 && (
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem', marginTop: 0 }}>Recent Attempts</h2>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {recentAttempts.map(a => (
              <div key={a.id} className="card" style={{ padding: '0.85rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: 'var(--text-lg)', color: a.score >= 72 ? 'var(--color-green)' : 'var(--color-yellow)' }}>{a.score}%</span>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                    {a.mode === 'mock' ? `Mock: ${a.mockId}` : a.mode} · {a.questions.length}q
                  </span>
                  {a.passed !== undefined && (
                    <span style={{ fontSize: 'var(--text-xs)', color: a.passed ? 'var(--color-green)' : 'var(--color-red)' }}>
                      {a.passed ? '✅ PASS' : '❌ FAIL'}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-subtle)' }}>
                  {new Date(a.finishedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '0.75rem', textAlign: 'right' }}>
            <a href="/progress" className="btn btn-ghost btn-sm">View all attempts →</a>
          </div>
        </div>
      )}

      {totalAttempted === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--color-border)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚀</div>
          <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Ready to start studying?</h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>Take a quiz or run a mock exam to track your progress.</p>
          <a href="/quiz" className="btn btn-primary">Start Quizzing →</a>
        </div>
      )}
    </div>
  );
}
