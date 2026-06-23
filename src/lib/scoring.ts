/**
 * Scoring helpers for quiz and mock attempts.
 */

export interface QuestionResult {
  questionId: string;
  correct: boolean;
  selectedKeys: string[];
  correctKeys: string[];
}

/**
 * Grade a single question.
 * For 'single' type: one answer must match exactly.
 * For 'multi' type: selected set must equal correct set exactly.
 */
export function gradeQuestion(
  selectedKeys: string[],
  correctKeys: string[],
): boolean {
  if (selectedKeys.length !== correctKeys.length) return false;
  const selected = new Set(selectedKeys);
  return correctKeys.every(k => selected.has(k));
}

/**
 * Grade a full set of questions and return 0–100 score + per-question results.
 */
export function gradeAttempt(
  questionIds: string[],
  answers: Record<string, string[]>,
  correctAnswers: Record<string, string[]>,
): {
  score: number;
  results: QuestionResult[];
  correctIds: string[];
  wrongIds: string[];
} {
  const results: QuestionResult[] = questionIds.map(id => {
    const selected = answers[id] ?? [];
    const correct = correctAnswers[id] ?? [];
    return {
      questionId: id,
      correct: gradeQuestion(selected, correct),
      selectedKeys: selected,
      correctKeys: correct,
    };
  });

  const totalAnswered = results.filter(r => r.selectedKeys.length > 0).length;
  const correctCount = results.filter(r => r.correct).length;
  const score = questionIds.length > 0
    ? Math.round((correctCount / questionIds.length) * 100)
    : 0;

  const correctIds = results.filter(r => r.correct).map(r => r.questionId);
  const wrongIds   = results.filter(r => !r.correct && r.selectedKeys.length > 0).map(r => r.questionId);

  return { score, results, correctIds, wrongIds };
}

/**
 * Determine pass/fail for a mock exam.
 */
export function isPassed(score: number, passingScorePercent: number): boolean {
  return score >= passingScorePercent;
}

/**
 * Format a duration in seconds as MM:SS.
 */
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/**
 * Shuffle an array (Fisher-Yates).
 */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
