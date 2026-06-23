/**
 * Typed localStorage wrapper for all study-site state.
 * All progress lives here — no backend, no auth.
 */

// ── Types ──────────────────────────────────────────────────────────────────────

export type QuizMode = 'all' | 'starred' | 'missed' | 'mock';

export interface Attempt {
  id: string;
  mockId?: string;
  mode: QuizMode;
  /** question IDs in the order they were presented */
  questions: string[];
  /** question ID → selected option keys */
  answers: Record<string, string[]>;
  /** 0–100 */
  score: number;
  /** only for mock attempts */
  passed?: boolean;
  passingScorePercent?: number;
  startedAt: string; // ISO
  finishedAt: string; // ISO
}

export interface InProgressMock {
  mockId: string;
  startedAt: string; // ISO
  answers: Record<string, string[]>;
  /** milliseconds remaining */
  remainingMs: number;
}

// ── Storage Keys ──────────────────────────────────────────────────────────────

const KEYS = {
  attempts:   'saa_attempts',
  starred:    'saa_starred',
  missed:     'saa_missed',
  mockWip:    'saa_mock_wip',
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ── Attempts ──────────────────────────────────────────────────────────────────

export function getAttempts(): Attempt[] {
  return read<Attempt[]>(KEYS.attempts, []);
}

export function saveAttempt(attempt: Omit<Attempt, 'id'>): Attempt {
  const full: Attempt = { ...attempt, id: generateId() };
  const all = getAttempts();
  all.unshift(full); // newest first
  write(KEYS.attempts, all);
  return full;
}

export function deleteAttempt(id: string): void {
  const all = getAttempts().filter(a => a.id !== id);
  write(KEYS.attempts, all);
}

export function clearAllAttempts(): void {
  write(KEYS.attempts, []);
}

// ── Starred Questions ─────────────────────────────────────────────────────────

export function getStarred(): string[] {
  return read<string[]>(KEYS.starred, []);
}

export function isStarred(questionId: string): boolean {
  return getStarred().includes(questionId);
}

export function toggleStar(questionId: string): boolean {
  const starred = getStarred();
  const idx = starred.indexOf(questionId);
  if (idx === -1) {
    starred.push(questionId);
    write(KEYS.starred, starred);
    return true;
  } else {
    starred.splice(idx, 1);
    write(KEYS.starred, starred);
    return false;
  }
}

// ── Missed Questions ──────────────────────────────────────────────────────────
// Tracks which question IDs were wrong on their LATEST attempt.
// Once answered correctly, they drop out of the drill pool.

export function getMissed(): string[] {
  return read<string[]>(KEYS.missed, []);
}

/**
 * Call after each attempt completes.
 * - Add wrongIds to missed set
 * - Remove correctIds from missed set
 */
export function updateMissed(correctIds: string[], wrongIds: string[]): void {
  let missed = getMissed();
  // Add newly missed
  wrongIds.forEach(id => {
    if (!missed.includes(id)) missed.push(id);
  });
  // Remove now-correct
  missed = missed.filter(id => !correctIds.includes(id));
  write(KEYS.missed, missed);
}

// ── In-Progress Mock ──────────────────────────────────────────────────────────

export function getInProgressMock(): InProgressMock | null {
  return read<InProgressMock | null>(KEYS.mockWip, null);
}

export function saveInProgressMock(wip: InProgressMock): void {
  write(KEYS.mockWip, wip);
}

export function clearInProgressMock(): void {
  if (typeof window !== 'undefined') localStorage.removeItem(KEYS.mockWip);
}

// ── Full export/import ────────────────────────────────────────────────────────

export interface FullState {
  attempts: Attempt[];
  starred: string[];
  missed: string[];
}

export function exportState(): FullState {
  return {
    attempts: getAttempts(),
    starred:  getStarred(),
    missed:   getMissed(),
  };
}

export function importState(state: FullState): void {
  write(KEYS.attempts, state.attempts);
  write(KEYS.starred,  state.starred);
  write(KEYS.missed,   state.missed);
}

export function resetEverything(): void {
  clearAllAttempts();
  write(KEYS.starred, []);
  write(KEYS.missed, []);
  clearInProgressMock();
}
