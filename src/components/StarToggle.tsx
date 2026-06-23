'use client';
import { useState, useEffect } from 'react';
import { isStarred, toggleStar } from '../lib/storage';

interface Props {
  questionId: string;
}

export default function StarToggle({ questionId }: Props) {
  const [starred, setStarred] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setStarred(isStarred(questionId));
    setMounted(true);
  }, [questionId]);

  if (!mounted) return null;

  const handleToggle = () => {
    const nowStarred = toggleStar(questionId);
    setStarred(nowStarred);
  };

  return (
    <button
      id={`star-${questionId}`}
      onClick={handleToggle}
      aria-label={starred ? 'Remove from starred' : 'Star this question'}
      aria-pressed={starred}
      style={{
        background: starred ? 'var(--color-yellow-dim)' : 'var(--color-surface)',
        border: `1px solid ${starred ? 'var(--color-yellow)' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-md)',
        color: starred ? 'var(--color-yellow)' : 'var(--color-text-muted)',
        cursor: 'pointer',
        padding: '0.4rem 0.75rem',
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        transition: 'all 0.15s ease',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {starred ? '⭐ Starred' : '☆ Star'}
    </button>
  );
}
