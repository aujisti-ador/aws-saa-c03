/**
 * Export helpers: single attempt → Markdown, all state → JSON, JSON → import.
 */

import type { Attempt, FullState } from './storage';

// ── Markdown export for a single attempt ──────────────────────────────────────

export interface QuestionMeta {
  id: string;
  stem: string;
  options: Record<string, string>;
  answer: string[];
  service: string;
  domain: string;
}

export function attemptToMarkdown(
  attempt: Attempt,
  questions: QuestionMeta[],
): string {
  const date = new Date(attempt.finishedAt).toLocaleString();
  const mode = attempt.mockId ? `Mock: ${attempt.mockId}` : attempt.mode;

  const lines: string[] = [
    `# AWS SAA-C03 Study Attempt`,
    ``,
    `| Field | Value |`,
    `|---|---|`,
    `| Date | ${date} |`,
    `| Mode | ${mode} |`,
    `| Score | ${attempt.score}% |`,
    attempt.passed !== undefined
      ? `| Result | ${attempt.passed ? '✅ PASS' : '❌ FAIL'} (passing: ${attempt.passingScorePercent}%) |`
      : '',
    `| Questions | ${attempt.questions.length} |`,
    ``,
    `---`,
    ``,
  ];

  attempt.questions.forEach((qId, i) => {
    const meta = questions.find(q => q.id === qId);
    const selected = attempt.answers[qId] ?? [];
    const correct = meta?.answer ?? [];
    const isCorrect =
      selected.length === correct.length &&
      correct.every(k => selected.includes(k));

    lines.push(`## Q${i + 1}. ${meta?.stem ?? qId}`);
    lines.push(``);

    if (meta) {
      Object.entries(meta.options).forEach(([key, val]) => {
        const isAns = correct.includes(key);
        const isSel = selected.includes(key);
        const marker = isAns && isSel ? '✅' : isSel ? '❌' : isAns ? '⭕' : '  ';
        lines.push(`- ${marker} **${key}.** ${val}`);
      });
      lines.push(``);
      lines.push(
        `**Your answer:** ${selected.join(', ') || '(unanswered)'}  ` +
        `**Correct:** ${correct.join(', ')} — ${isCorrect ? '✅ Correct' : '❌ Wrong'}`
      );
    }

    lines.push(``);
    lines.push(`---`);
    lines.push(``);
  });

  return lines.filter(l => l !== '').join('\n');
}

// ── JSON export ───────────────────────────────────────────────────────────────

export function exportToJson(state: FullState): string {
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...state }, null, 2);
}

export function importFromJson(json: string): FullState {
  const parsed = JSON.parse(json) as Record<string, unknown>;
  return {
    attempts: (parsed.attempts as Attempt[]) ?? [],
    starred:  (parsed.starred  as string[])  ?? [],
    missed:   (parsed.missed   as string[])  ?? [],
  };
}

// ── Browser download helpers ──────────────────────────────────────────────────

export function downloadText(content: string, filename: string, type = 'text/plain'): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadMarkdown(content: string, filename: string): void {
  downloadText(content, filename, 'text/markdown');
}

export function downloadJson(content: string, filename: string): void {
  downloadText(content, filename, 'application/json');
}
