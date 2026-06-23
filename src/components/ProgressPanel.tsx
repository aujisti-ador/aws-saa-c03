'use client';
import { useState, useEffect } from 'react';
import { getAttempts, deleteAttempt, exportState, importState, resetEverything } from '../lib/storage';
import { exportToJson, importFromJson, downloadJson, downloadMarkdown, attemptToMarkdown } from '../lib/export';
import { computeAnalyticsFull } from '../lib/analytics';
import type { QuestionFull } from '../lib/analytics';
import type { QuestionMeta } from '../lib/export';

interface Props {
  questions: QuestionFull[];
}

const DOMAIN_COLOR: Record<string, string> = {
  'secure':         'var(--color-domain-secure)',
  'resilient':      'var(--color-domain-resilient)',
  'performant':     'var(--color-domain-perf)',
  'cost-optimized': 'var(--color-domain-cost)',
};

function AccBar({ pct, color }: { pct: number; color?: string }) {
  const c = color ?? (pct >= 72 ? 'var(--color-green)' : pct >= 55 ? 'var(--color-yellow)' : 'var(--color-red)');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
      <div style={{ flex: 1, height: 6, background: 'var(--color-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: c, borderRadius: 999, transition: 'width 0.5s ease' }} />
      </div>
      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: c, minWidth: '2.5rem', textAlign: 'right' }}>{pct}%</span>
    </div>
  );
}

function Trend({ v }: { v: number }) {
  if (Math.abs(v) < 3) return <span style={{ color: 'var(--color-text-subtle)', fontSize: 'var(--text-xs)' }}>—</span>;
  const up = v > 0;
  return (
    <span style={{ color: up ? 'var(--color-green)' : 'var(--color-red)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
      {up ? '▲' : '▼'} {Math.abs(v)}%
    </span>
  );
}

const PASS_LINE = 72;

function ExamReadinessBar({ pct, answered, total }: { pct: number; answered: number; total: number }) {
  const fillColor = pct >= PASS_LINE ? 'var(--color-green)' : pct >= 60 ? 'var(--color-yellow)' : 'var(--color-red)';
  const label = pct >= PASS_LINE ? 'Exam Ready' : pct >= 60 ? 'Almost There' : 'Keep Studying';
  const coverage = total > 0 ? Math.round((answered / total) * 100) : 0;

  return (
    <div className="card" style={{ padding: '1.4rem 1.6rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.4rem' }}>
        <span style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>Exam Readiness</span>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
          {answered} questions answered · {coverage}% of {total} covered
        </span>
      </div>

      {/* Main accuracy bar with 72% pass-line marker */}
      <div style={{ position: 'relative', marginBottom: '0.35rem' }}>
        {/* Track */}
        <div style={{ height: 22, background: 'var(--color-surface-2)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{
            width: `${pct}%`, height: '100%', background: fillColor,
            borderRadius: 8, transition: 'width 0.6s ease',
            backgroundImage: pct >= PASS_LINE
              ? 'linear-gradient(90deg,rgba(255,255,255,0.05) 0%,rgba(255,255,255,0.12) 100%)'
              : undefined,
          }} />
        </div>
        {/* 72% pass-line */}
        <div style={{
          position: 'absolute', top: 0, bottom: 0, left: `${PASS_LINE}%`,
          width: 2, background: 'rgba(255,255,255,0.6)', borderRadius: 1,
          transform: 'translateX(-50%)',
        }} />
        {/* Score label inside/on top of bar */}
        <div style={{
          position: 'absolute', top: '50%', transform: 'translateY(-50%)',
          left: `max(2%, min(${pct}% - 3.5rem, 88%))`,
          fontSize: 'var(--text-xs)', fontWeight: 800, color: pct > 15 ? '#fff' : fillColor,
          pointerEvents: 'none', whiteSpace: 'nowrap',
        }}>
          {pct}%
        </div>
      </div>

      {/* Labels row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', position: 'relative', marginBottom: '0.9rem' }}>
        <span>0%</span>
        <span style={{
          position: 'absolute', left: `${PASS_LINE}%`, transform: 'translateX(-50%)',
          color: 'rgba(255,255,255,0.7)', fontWeight: 700,
        }}>
          PASS {PASS_LINE}%
        </span>
        <span>100%</span>
      </div>

      {/* Status row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span style={{
          display: 'inline-block', padding: '0.2rem 0.75rem', borderRadius: 999,
          background: fillColor, color: '#000', fontSize: 'var(--text-xs)', fontWeight: 700,
        }}>
          {label}
        </span>
        {pct < PASS_LINE && (
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Need <strong style={{ color: fillColor }}>{PASS_LINE - pct}% more</strong> to reach the pass line
          </span>
        )}
        {pct >= PASS_LINE && (
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)' }}>
            ✓ {pct - PASS_LINE}% above pass line — book the exam!
          </span>
        )}
      </div>

      {/* Coverage sub-bar */}
      <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
          <span>Question Coverage</span>
          <span>{answered} / {total} unique questions seen</span>
        </div>
        <div style={{ height: 6, background: 'var(--color-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ width: `${coverage}%`, height: '100%', background: 'var(--color-accent)', borderRadius: 999, transition: 'width 0.6s ease' }} />
        </div>
      </div>
    </div>
  );
}

export default function ProgressPanel({ questions }: Props) {
  const [tab, setTab] = useState<'metrics' | 'history'>('metrics');
  const [attempts, setAttempts] = useState<ReturnType<typeof getAttempts>>([]);
  const [mounted, setMounted] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');

  const refresh = () => setAttempts(getAttempts());
  useEffect(() => { refresh(); setMounted(true); }, []);

  if (!mounted) return <div style={{ color: 'var(--color-text-muted)' }}>Loading…</div>;

  const analytics = computeAnalyticsFull(attempts, questions);
  const hasData = attempts.length > 0;

  const handleDelete = (id: string) => { deleteAttempt(id); refresh(); };
  const handleReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    resetEverything(); refresh(); setConfirmReset(false);
  };
  const handleExport = () => downloadJson(exportToJson(exportState()), `saa-progress-${Date.now()}.json`);
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try { importState(importFromJson(ev.target?.result as string)); refresh(); setImportError(''); }
      catch { setImportError('Invalid backup file.'); }
    };
    reader.readAsText(file);
  };
  const handleDownloadAttempt = (id: string) => {
    const a = attempts.find(x => x.id === id);
    if (!a) return;
    const qm: QuestionMeta[] = questions.map(q => ({ id: q.id, stem: q.id, options: {}, answer: q.answer, service: q.service, domain: q.domain }));
    downloadMarkdown(attemptToMarkdown(a, qm), `attempt-${id}.md`);
  };

  // ── Tab bar ─────────────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      {/* Top actions */}
      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn btn-ghost" onClick={handleExport}>↓ Export JSON</button>
        <label className="btn btn-ghost" style={{ cursor: 'pointer' }}>
          ↑ Import JSON
          <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
        </label>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button className={`btn ${confirmReset ? 'btn-danger' : 'btn-ghost'}`} onClick={handleReset}>
            {confirmReset ? '⚠ Confirm Reset' : 'Reset Everything'}
          </button>
          {confirmReset && <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>Cancel</button>}
        </div>
      </div>

      {importError && (
        <div style={{ background: 'var(--color-red-dim)', color: 'var(--color-red)', padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: 'var(--text-sm)' }}>
          {importError}
        </div>
      )}

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0' }}>
        {(['metrics', 'history'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '0.5rem 1.1rem', fontFamily: 'var(--font-sans)', fontWeight: 600,
            fontSize: 'var(--text-sm)', cursor: 'pointer', border: 'none',
            background: 'none', borderBottom: `2px solid ${tab === t ? 'var(--color-accent)' : 'transparent'}`,
            color: tab === t ? 'var(--color-accent)' : 'var(--color-text-muted)',
            marginBottom: '-1px', transition: 'color 0.15s ease',
          }}>
            {t === 'metrics' ? '📊 Metrics' : '🕑 History'}
          </button>
        ))}
      </div>

      {/* ── METRICS TAB ─────────────────────────────────────────────────────── */}
      {tab === 'metrics' && (
        !hasData ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--color-border)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📊</div>
            <p style={{ color: 'var(--color-text-muted)' }}>Complete a quiz or mock exam to see your analytics here.</p>
            <a href="/quiz" className="btn btn-primary" style={{ marginTop: '1rem' }}>Start Quizzing →</a>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1.25rem' }}>

            {/* Summary stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
              {[
                { label: 'Overall Accuracy', value: `${analytics.overallAccuracy}%`, color: analytics.overallAccuracy >= 72 ? 'var(--color-green)' : analytics.overallAccuracy >= 55 ? 'var(--color-yellow)' : 'var(--color-red)' },
                { label: 'Questions Answered', value: analytics.totalQuestions.toString(), color: 'var(--color-blue)' },
                { label: 'Unique Questions', value: analytics.uniqueQuestionsSeen.toString(), color: 'var(--color-teal)' },
                { label: 'Sessions', value: attempts.length.toString(), color: 'var(--color-accent)' },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                  <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Exam readiness progress bar */}
            <ExamReadinessBar
              pct={analytics.overallAccuracy}
              answered={analytics.uniqueQuestionsSeen}
              total={questions.length}
            />

            {/* Weak areas — most important section */}
            {analytics.weakAreas.length > 0 && (
              <div className="card" style={{ padding: '1.25rem 1.5rem', borderColor: 'rgba(248,81,73,0.4)' }}>
                <h3 style={{ margin: '0 0 1rem', fontSize: 'var(--text-base)', color: 'var(--color-red)' }}>
                  🎯 Weak Areas — Study These First
                </h3>
                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  {analytics.weakAreas.map(w => (
                    <div key={w.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <div style={{ minWidth: 120, fontSize: 'var(--text-sm)', fontWeight: 600 }}>{w.key}</div>
                      <div style={{ flex: 1, minWidth: 120 }}><AccBar pct={w.accuracy} /></div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {w.attempts} attempts
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {w.topicSlug && (
                          <a href={`/topics/${w.topicSlug}`} className="btn btn-ghost btn-sm">Read →</a>
                        )}
                        <a href={`/quiz?service=${encodeURIComponent(w.key)}`} className="btn btn-primary btn-sm">Drill →</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* By domain */}
            <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: 'var(--text-base)' }}>By Domain</h3>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {analytics.byDomain.map(b => (
                  <div key={b.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: 'var(--text-sm)' }}>
                      <span style={{ fontWeight: 600 }}>{b.label}</span>
                      <span style={{ display: 'flex', gap: '0.75rem', color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>
                        <Trend v={b.trend} />
                        <span>{b.correct}/{b.attempts}</span>
                      </span>
                    </div>
                    <AccBar pct={b.accuracy} />
                  </div>
                ))}
              </div>
            </div>

            {/* By difficulty */}
            <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: 'var(--text-base)' }}>By Difficulty</h3>
              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {analytics.byDifficulty.map(b => (
                  <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className={`badge badge-${b.label}`} style={{ minWidth: 56 }}>{b.label}</span>
                    <div style={{ flex: 1 }}><AccBar pct={b.accuracy} /></div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{b.correct}/{b.attempts}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Per-service table */}
            <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: 'var(--text-base)' }}>All Services — Worst First</h3>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {analytics.byService.map(b => (
                  <div key={b.label} style={{ display: 'grid', gridTemplateColumns: '130px 1fr auto auto', gap: '0.6rem', alignItems: 'center' }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.label}</span>
                    <AccBar pct={b.accuracy} />
                    <Trend v={b.trend} />
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{b.correct}/{b.attempts}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Score trend (mini) */}
            {analytics.scoreHistory.length > 1 && (
              <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
                <h3 style={{ margin: '0 0 1rem', fontSize: 'var(--text-base)' }}>Score History (latest {Math.min(analytics.scoreHistory.length, 10)})</h3>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {analytics.scoreHistory.slice(0, 10).map((p, i) => {
                    const date = new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    const scoreColor = p.score >= 72 ? 'var(--color-green)' : p.score >= 55 ? 'var(--color-yellow)' : 'var(--color-red)';
                    return (
                      <div key={i} style={{ display: 'grid', gridTemplateColumns: '70px 1fr 48px', gap: '0.6rem', alignItems: 'center' }}>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{date}</span>
                        <div style={{ height: 4, background: 'var(--color-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                          <div style={{ width: `${p.score}%`, height: '100%', background: scoreColor, borderRadius: 999 }} />
                        </div>
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: scoreColor, textAlign: 'right' }}>{p.score}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )
      )}

      {/* ── HISTORY TAB ─────────────────────────────────────────────────────── */}
      {tab === 'history' && (
        attempts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--color-border)' }}>
            <p style={{ color: 'var(--color-text-muted)' }}>No attempts yet.</p>
            <a href="/quiz" className="btn btn-primary" style={{ marginTop: '1rem' }}>Start Quizzing →</a>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {attempts.map(a => {
              const date = new Date(a.finishedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
              const scoreColor = a.score >= 72 ? 'var(--color-green)' : a.score >= 55 ? 'var(--color-yellow)' : 'var(--color-red)';
              return (
                <div key={a.id} className="card" style={{ padding: '0.9rem 1.1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                      <span style={{ fontWeight: 800, fontSize: 'var(--text-xl)', color: scoreColor, minWidth: '3.5rem' }}>{a.score}%</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                          {a.mode === 'mock' ? `Mock: ${a.mockId}` : `${a.mode.charAt(0).toUpperCase() + a.mode.slice(1)} Quiz`}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                          {a.questions.length} questions · {date}
                          {a.passed !== undefined && (
                            <span style={{ marginLeft: '0.5rem', color: a.passed ? 'var(--color-green)' : 'var(--color-red)', fontWeight: 600 }}>
                              {a.passed ? '✅ PASS' : '❌ FAIL'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleDownloadAttempt(a.id)}>↓ MD</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>✕</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
