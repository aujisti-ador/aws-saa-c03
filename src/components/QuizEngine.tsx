'use client';
import { useState, useEffect, useCallback } from 'react';
import { getStarred, getMissed, toggleStar, isStarred, saveAttempt, updateMissed } from '../lib/storage';
import { gradeQuestion } from '../lib/scoring';

export interface QuizQuestion {
  id: string;
  domain: string;
  service: string;
  difficulty: string;
  type: 'single' | 'multi';
  options: Record<string, string>;
  answer: string[];
  tags: string[];
  stem: string;
  explanation: string;
}

interface Props {
  questions: QuizQuestion[];
  initialMode: 'all' | 'starred' | 'missed';
  initialService: string;
  initialDomain: string;
  initialDifficulty: string;
}

type QuizMode = 'all' | 'starred' | 'missed';

export default function QuizEngine({
  questions,
  initialMode,
  initialService,
  initialDomain,
  initialDifficulty,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<QuizMode>(initialMode);
  const [filterService, setFilterService] = useState(initialService);
  const [filterDomain, setFilterDomain] = useState(initialDomain);
  const [filterDifficulty, setFilterDifficulty] = useState(initialDifficulty);

  // Quiz state
  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [starredIds, setStarredIds] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setStarredIds(getStarred());
    setMounted(true);
  }, []);

  const buildDeck = useCallback((m: QuizMode, service: string, domain: string, difficulty: string): QuizQuestion[] => {
    let pool = [...questions];

    if (m === 'starred') {
      const starred = getStarred();
      pool = pool.filter(q => starred.includes(q.id));
    } else if (m === 'missed') {
      const missed = getMissed();
      pool = pool.filter(q => missed.includes(q.id));
    } else {
      if (domain) pool = pool.filter(q => q.domain === domain);
      if (service) pool = pool.filter(q => q.service === service);
      if (difficulty) pool = pool.filter(q => q.difficulty === difficulty);
    }

    return pool;
  }, [questions]);

  const startQuiz = () => {
    const d = buildDeck(mode, filterService, filterDomain, filterDifficulty);
    setDeck(d);
    setCurrentIdx(0);
    setSelected([]);
    setSubmitted(false);
    setShowExplanation(false);
    setAnswers({});
    setStarted(true);
    setFinished(false);
    setScore(0);
  };

  const finishQuiz = (finalAnswers: Record<string, string[]>, finalDeck: QuizQuestion[]) => {
    const correctIds: string[] = [];
    const wrongIds: string[] = [];
    finalDeck.forEach(q => {
      const sel = finalAnswers[q.id] ?? [];
      if (gradeQuestion(sel, q.answer)) correctIds.push(q.id);
      else wrongIds.push(q.id);
    });
    const s = finalDeck.length > 0 ? Math.round((correctIds.length / finalDeck.length) * 100) : 0;
    setScore(s);
    updateMissed(correctIds, wrongIds);
    saveAttempt({
      mode: mode as 'all' | 'starred' | 'missed',
      questions: finalDeck.map(q => q.id),
      answers: finalAnswers,
      score: s,
      startedAt: new Date().toISOString(),
      finishedAt: new Date().toISOString(),
    });
    setFinished(true);
  };

  const toggleOption = (key: string) => {
    if (submitted) return;
    const q = deck[currentIdx];
    if (!q) return;
    if (q.type === 'single') {
      setSelected([key]);
    } else {
      setSelected(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
    }
  };

  const submitAnswer = () => {
    const q = deck[currentIdx];
    if (!q || selected.length === 0) return;
    const newAnswers = { ...answers, [q.id]: selected };
    setAnswers(newAnswers);
    setSubmitted(true);
    setShowExplanation(false);
  };

  const goNext = () => {
    const newAnswers = submitted ? { ...answers, [deck[currentIdx]!.id]: selected } : answers;
    if (currentIdx + 1 >= deck.length) {
      finishQuiz(newAnswers, deck);
    } else {
      const nextQ = deck[currentIdx + 1]!;
      setCurrentIdx(i => i + 1);
      setSelected(newAnswers[nextQ.id] ?? []);
      setSubmitted(!!newAnswers[nextQ.id]);
      setShowExplanation(false);
    }
  };

  const goPrev = () => {
    if (currentIdx <= 0) return;
    const prevQ = deck[currentIdx - 1]!;
    setCurrentIdx(i => i - 1);
    setSelected(answers[prevQ.id] ?? []);
    setSubmitted(!!answers[prevQ.id]);
    setShowExplanation(false);
  };

  const handleStar = (qId: string) => {
    toggleStar(qId);
    setStarredIds(getStarred());
  };

  // Derive filter options
  const services = [...new Set(questions.map(q => q.service))].sort();
  const domains = [
    { value: 'secure', label: 'Secure Architectures' },
    { value: 'resilient', label: 'Resilient Architectures' },
    { value: 'performant', label: 'High-Performing' },
    { value: 'cost-optimized', label: 'Cost-Optimized' },
  ];

  const previewCount = buildDeck(mode, filterService, filterDomain, filterDifficulty).length;

  if (!mounted) {
    return <div style={{ color: 'var(--color-text-muted)', padding: '2rem 0' }}>Loading quiz…</div>;
  }

  // ── Finished screen ────────────────────────────────────────────────────────
  if (finished) {
    const correct = deck.filter(q => gradeQuestion(answers[q.id] ?? [], q.answer)).length;
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', padding: '3rem 0' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{score >= 72 ? '🎉' : '📖'}</div>
        <h2 style={{ fontSize: 'var(--text-3xl)', marginTop: 0, marginBottom: '0.5rem' }}>
          <span style={{ color: score >= 72 ? 'var(--color-green)' : 'var(--color-yellow)' }}>{score}%</span>
        </h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
          {correct} of {deck.length} correct
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={startQuiz}>Try Again</button>
          <button className="btn btn-ghost" onClick={() => { setStarted(false); setFinished(false); }}>Change Filters</button>
          <a href="/progress" className="btn btn-ghost">View Progress →</a>
        </div>
      </div>
    );
  }

  // ── Setup screen ──────────────────────────────────────────────────────────
  if (!started) {
    const starredCount = getStarred().length;
    const missedCount = getMissed().length;

    return (
      <div className="animate-fade-in">
        {/* Mode selector */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {([
            { value: 'all',     label: 'All Questions', icon: '🧠' },
            { value: 'starred', label: `Starred (${starredCount})`, icon: '⭐' },
            { value: 'missed',  label: `Missed (${missedCount})`,  icon: '🎯' },
          ] as const).map(m => (
            <button
              key={m.value}
              className={`btn ${mode === m.value ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setMode(m.value)}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>

        {/* Filters (only for 'all' mode) */}
        {mode === 'all' && (
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.75rem', alignItems: 'center' }}>
            <select value={filterDomain} onChange={e => setFilterDomain(e.target.value)}>
              <option value="">All domains</option>
              {domains.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
            <select value={filterService} onChange={e => setFilterService(e.target.value)}>
              <option value="">All services</option>
              {services.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)}>
              <option value="">All difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            {(filterDomain || filterService || filterDifficulty) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setFilterDomain(''); setFilterService(''); setFilterDifficulty(''); }}>
                Clear ×
              </button>
            )}
          </div>
        )}

        <div style={{ maxWidth: '520px' }}>
          <div className="card" style={{ textAlign: 'center', padding: '3rem 2.5rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem', lineHeight: 1 }}>
              {mode === 'all' ? '🧠' : mode === 'starred' ? '⭐' : '🎯'}
            </div>
            <h2 style={{ marginTop: 0, marginBottom: '0.5rem', fontSize: 'var(--text-2xl)' }}>
              {mode === 'all' ? 'Practice Quiz' : mode === 'starred' ? 'Drill Starred' : 'Drill Missed'}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              {previewCount === 0
                ? mode === 'starred' ? 'No starred questions yet. Star questions during a quiz to drill them here.'
                : mode === 'missed' ? 'No missed questions yet. Keep quizzing to build this pool.'
                : 'No questions match your current filters.'
                : `${previewCount} question${previewCount !== 1 ? 's' : ''} in this session`}
            </p>
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.7rem 1.5rem' }}
              onClick={startQuiz}
              disabled={previewCount === 0}
            >
              Start Quiz →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Quiz screen ────────────────────────────────────────────────────────────
  const currentQ = deck[currentIdx];
  if (!currentQ) return null;

  const isCorrect = submitted && gradeQuestion(answers[currentQ.id] ?? [], currentQ.answer);
  const isWrong = submitted && !isCorrect;
  const isQStarred = starredIds.includes(currentQ.id);

  return (
    <div className="animate-fade-in">
      {/* Progress bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
        <span>Question {currentIdx + 1} of {deck.length}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => finishQuiz(answers, deck)}>End Quiz</button>
      </div>
      <div className="progress-bar-track" style={{ marginBottom: '1.5rem' }}>
        <div className="progress-bar-fill" style={{ width: `${((currentIdx) / deck.length) * 100}%` }} />
      </div>

      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className={`badge badge-${currentQ.difficulty}`}>{currentQ.difficulty}</span>
          <span className="badge" style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>{currentQ.service}</span>
          <span className={`badge badge-${currentQ.domain.replace('-optimized','')}`}>{currentQ.domain}</span>
          {currentQ.type === 'multi' && (
            <span className="badge" style={{ background: 'var(--color-blue-dim)', color: 'var(--color-blue)' }}>Select multiple</span>
          )}
        </div>
        <button
          onClick={() => handleStar(currentQ.id)}
          aria-pressed={isQStarred}
          style={{
            background: isQStarred ? 'var(--color-yellow-dim)' : 'var(--color-surface)',
            border: `1px solid ${isQStarred ? 'var(--color-yellow)' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius-md)',
            color: isQStarred ? 'var(--color-yellow)' : 'var(--color-text-muted)',
            cursor: 'pointer',
            padding: '0.35rem 0.65rem',
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            transition: 'all 0.15s ease',
            fontFamily: 'var(--font-sans)',
          }}
        >
          {isQStarred ? '⭐ Starred' : '☆ Star'}
        </button>
      </div>

      {/* Question stem */}
      <div className="question-stem" dangerouslySetInnerHTML={{ __html: currentQ.stem }} />

      {/* Options */}
      <div style={{ marginBottom: '1rem' }}>
        {Object.entries(currentQ.options).map(([key, val]) => {
          const isSel = selected.includes(key);
          const isCorrectKey = currentQ.answer.includes(key);
          let cls = 'option-btn';
          if (submitted) {
            if (isCorrectKey) cls += ' correct';
            else if (isSel) cls += ' wrong';
          } else if (isSel) cls += ' selected';
          return (
            <button key={key} className={cls} onClick={() => toggleOption(key)} disabled={submitted}>
              <span className="option-key">{key}</span>
              <span>{val}</span>
            </button>
          );
        })}
      </div>

      {/* Post-submit */}
      {submitted && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.2rem' }}>{isCorrect ? '✅' : '❌'}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowExplanation(s => !s)}>
              {showExplanation ? 'Hide' : 'Show'} Explanation
            </button>
          </div>
          {showExplanation && currentQ.explanation && (
            <div className="explanation-box" style={{ marginBottom: '1rem' }}>
              <h3>Explanation</h3>
              <div className="prose" style={{ maxWidth: '100%' }} dangerouslySetInnerHTML={{ __html: currentQ.explanation }} />
            </div>
          )}
        </div>
      )}

      {/* Nav */}
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={goPrev} disabled={currentIdx === 0}>← Prev</button>
        {!submitted ? (
          <button className="btn btn-primary" onClick={submitAnswer} disabled={selected.length === 0}>
            Submit
          </button>
        ) : (
          <button className="btn btn-primary" onClick={goNext}>
            {currentIdx + 1 >= deck.length ? 'Finish →' : 'Next →'}
          </button>
        )}
      </div>
    </div>
  );
}
