'use client';
import { useState, useEffect, useRef } from 'react';
import { gradeQuestion, formatTime, shuffle as shuffleArr } from '../lib/scoring';
import { saveAttempt, updateMissed, getInProgressMock, saveInProgressMock, clearInProgressMock } from '../lib/storage';

export interface MockQuestion {
  id: string;
  service: string;
  difficulty: string;
  type: 'single' | 'multi';
  options: Record<string, string>;
  answer: string[];
  stem: string;
  explanation: string;
}

interface MockDef {
  id: string;
  title: string;
  durationMinutes: number;
  passingScorePercent: number;
  shuffle: boolean;
}

interface Props {
  mockDef: MockDef;
  questions: MockQuestion[];
}

type Phase = 'confirm' | 'exam' | 'result';

export default function MockEngine({ mockDef, questions }: Props) {
  const [phase, setPhase] = useState<Phase>('confirm');
  const [deck, setDeck] = useState<MockQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [remainingMs, setRemainingMs] = useState(mockDef.durationMinutes * 60 * 1000);
  const [finalScore, setFinalScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const wip = getInProgressMock();
    if (wip && wip.mockId === mockDef.id) {
      const q = mockDef.shuffle ? shuffleArr(questions) : questions;
      setDeck(q);
      setAnswers(wip.answers);
      setRemainingMs(wip.remainingMs);
      setPhase('exam');
    }
  }, []);

  const startExam = () => {
    const q = mockDef.shuffle ? shuffleArr(questions) : questions;
    setDeck(q);
    setCurrentIdx(0);
    setAnswers({});
    setSelected([]);
    setSubmitted(false);
    setRemainingMs(mockDef.durationMinutes * 60 * 1000);
    setPhase('exam');
  };

  useEffect(() => {
    if (phase !== 'exam') return;
    timerRef.current = setInterval(() => {
      setRemainingMs(prev => {
        if (prev <= 1000) {
          clearInterval(timerRef.current!);
          finishExam();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [phase]);

  // Persist WIP every 5s
  useEffect(() => {
    if (phase !== 'exam') return;
    const id = setInterval(() => {
      saveInProgressMock({ mockId: mockDef.id, startedAt: new Date().toISOString(), answers, remainingMs });
    }, 5000);
    return () => clearInterval(id);
  }, [phase, answers, remainingMs]);

  const finishExam = () => {
    clearInterval(timerRef.current!);
    clearInProgressMock();
    const correctIds: string[] = [];
    const wrongIds: string[] = [];
    deck.forEach(q => {
      const sel = answers[q.id] ?? [];
      if (gradeQuestion(sel, q.answer)) correctIds.push(q.id);
      else wrongIds.push(q.id);
    });
    const score = deck.length > 0 ? Math.round((correctIds.length / deck.length) * 100) : 0;
    setFinalScore(score);
    updateMissed(correctIds, wrongIds);
    saveAttempt({
      mockId: mockDef.id,
      mode: 'mock',
      questions: deck.map(q => q.id),
      answers,
      score,
      passed: score >= mockDef.passingScorePercent,
      passingScorePercent: mockDef.passingScorePercent,
      startedAt: new Date().toISOString(),
      finishedAt: new Date().toISOString(),
    });
    setPhase('result');
  };

  const toggleOption = (key: string) => {
    if (submitted) return;
    const q = deck[currentIdx];
    if (!q) return;
    if (q.type === 'single') setSelected([key]);
    else setSelected(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const submitAnswer = () => {
    const q = deck[currentIdx];
    if (!q || selected.length === 0) return;
    setAnswers(prev => ({ ...prev, [q.id]: selected }));
    setSubmitted(true);
    setShowExplanation(false);
  };

  const goNext = () => {
    if (currentIdx + 1 >= deck.length) {
      finishExam();
    } else {
      const nextQ = deck[currentIdx + 1];
      setCurrentIdx(idx => idx + 1);
      setSelected(nextQ ? (answers[nextQ.id] ?? []) : []);
      setSubmitted(!!nextQ && !!answers[nextQ.id]);
      setShowExplanation(false);
    }
  };

  const goPrev = () => {
    if (currentIdx <= 0) return;
    const prevQ = deck[currentIdx - 1];
    setCurrentIdx(idx => idx - 1);
    setSelected(prevQ ? (answers[prevQ.id] ?? []) : []);
    setSubmitted(!!prevQ && !!answers[prevQ.id]);
    setShowExplanation(false);
  };

  const secondsLeft = Math.floor(remainingMs / 1000);
  const timerClass = secondsLeft < 300 ? 'timer danger' : secondsLeft < 600 ? 'timer warning' : 'timer';

  if (phase === 'confirm') {
    return (
      <div className="animate-fade-in" style={{ maxWidth: '540px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏱</div>
          <h2 style={{ marginTop: 0, marginBottom: '0.5rem' }}>{mockDef.title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', margin: '1.5rem 0', textAlign: 'left' }}>
            {[
              ['Questions', questions.length],
              ['Duration', `${mockDef.durationMinutes} min`],
              ['Passing Score', `${mockDef.passingScorePercent}%`],
              ['Shuffle', mockDef.shuffle ? 'Yes' : 'No'],
            ].map(([label, val]) => (
              <div key={String(label)} style={{ background: 'var(--color-surface-2)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{label}</div>
                <div style={{ fontWeight: 700 }}>{val}</div>
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', marginBottom: '1.5rem' }}>
            Once started, the timer runs continuously. Your in-progress answers are saved every 5 seconds so you can reload if needed.
          </p>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={startExam}>
            Start Exam →
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const passed = finalScore >= mockDef.passingScorePercent;
    const correct = deck.filter(q => gradeQuestion(answers[q.id] ?? [], q.answer)).length;
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem 0' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{passed ? '🎉' : '📖'}</div>
        <h2 style={{ fontSize: 'var(--text-3xl)', marginTop: 0, marginBottom: '0.5rem' }}>
          <span style={{ color: passed ? 'var(--color-green)' : 'var(--color-red)' }}>{finalScore}%</span>
        </h2>
        <p style={{ color: passed ? 'var(--color-green)' : 'var(--color-red)', fontWeight: 700, fontSize: 'var(--text-xl)', marginBottom: '0.5rem' }}>
          {passed ? '✅ PASS' : '❌ FAIL'}
        </p>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
          {correct} of {deck.length} correct · Passing: {mockDef.passingScorePercent}%
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => setPhase('confirm')}>Try Again</button>
          <a href="/mocks" className="btn btn-ghost">All Mocks</a>
          <a href="/progress" className="btn btn-ghost">View Progress →</a>
        </div>
      </div>
    );
  }

  const currentQ = deck[currentIdx];
  if (!currentQ) return null;

  return (
    <div className="animate-fade-in">
      {/* Header: timer + progress */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className={timerClass}>{formatTime(secondsLeft)}</span>
          <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>remaining</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            {currentIdx + 1} / {deck.length}
          </span>
          <button className="btn btn-danger btn-sm" onClick={finishExam}>End Exam</button>
        </div>
      </div>
      <div className="progress-bar-track" style={{ marginBottom: '1.5rem' }}>
        <div className="progress-bar-fill" style={{ width: `${((currentIdx) / deck.length) * 100}%` }} />
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <span className={`badge badge-${currentQ.difficulty}`}>{currentQ.difficulty}</span>
        <span className="badge" style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>{currentQ.service}</span>
        {currentQ.type === 'multi' && (
          <span className="badge" style={{ background: 'var(--color-blue-dim)', color: 'var(--color-blue)' }}>Select multiple</span>
        )}
      </div>

      {/* Stem */}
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

      {/* Explanation (after submit) */}
      {submitted && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.2rem' }}>
              {gradeQuestion(answers[currentQ.id] ?? [], currentQ.answer) ? '✅' : '❌'}
            </span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowExplanation(s => !s)}
            >
              {showExplanation ? 'Hide' : 'Show'} Explanation
            </button>
          </div>
          {showExplanation && (
            <div className="explanation-box" style={{ marginBottom: '1rem' }}>
              <h3>Explanation</h3>
              <div className="prose" style={{ maxWidth: '100%' }} dangerouslySetInnerHTML={{ __html: currentQ.explanation }} />
            </div>
          )}
        </div>
      )}

      {/* Nav buttons */}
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
