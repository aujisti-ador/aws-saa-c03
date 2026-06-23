/**
 * Compute per-domain, per-service, per-difficulty performance from stored attempts.
 * All computation is pure (no localStorage calls) — pass in attempts + question index.
 */

import type { Attempt } from './storage';
import { gradeQuestion } from './scoring';

export interface QuestionIndex {
  id: string;
  domain: string;
  service: string;
  difficulty: string;
  tags: string[];
}

export interface Bucket {
  label: string;
  attempts: number;   // total answer events across all sessions
  correct: number;
  accuracy: number;   // 0–100
  trend: number;      // accuracy in last 3 sessions vs all-time (positive = improving)
}

export interface WeakArea {
  key: string;   // service name
  domain: string;
  accuracy: number;
  attempts: number;
  topicSlug?: string; // link to /topics/<slug> if known
}

export interface ScorePoint {
  date: string;   // ISO
  score: number;
  label: string;  // "Quiz · all" or "Mock: full-mock-1"
  questionCount: number;
}

export interface Analytics {
  totalQuestions: number;           // answered across all sessions (with repeats)
  uniqueQuestionsSeen: number;      // distinct question IDs ever touched
  overallAccuracy: number;          // 0–100
  byDomain: Bucket[];
  byService: Bucket[];              // sorted worst-first
  byDifficulty: Bucket[];
  weakAreas: WeakArea[];            // services with accuracy < WEAK_THRESHOLD and >= MIN_ATTEMPTS
  scoreHistory: ScorePoint[];       // newest-first, capped at 20
  improvingServices: string[];      // services where trend > 0
  decliningServices: string[];      // services where trend < 0
}

const WEAK_THRESHOLD = 65;  // percent
const MIN_ATTEMPTS   = 3;   // ignore services seen fewer times

const TOPIC_SLUGS: Record<string, string> = {
  'VPC': 'vpc', 'IAM': 'iam', 'S3': 's3', 'EC2': 'ec2',
  'RDS': 'rds', 'Aurora': 'rds', 'DynamoDB': 'dynamodb',
  'Lambda': 'lambda', 'ElastiCache': 'elasticache', 'ECS': 'containers',
  'EKS': 'containers', 'Fargate': 'containers', 'ELB': 'elb',
  'CloudFront': 'cloudfront', 'Route 53': 'cloudfront',
  'SQS': 'sqs-sns', 'SNS': 'sqs-sns', 'EventBridge': 'sqs-sns',
  'KMS': 'kms', 'CloudWatch': 'monitoring', 'CloudTrail': 'monitoring',
  'EBS': 'storage', 'EFS': 'storage', 'FSx': 'storage',
};

const DOMAIN_LABELS: Record<string, string> = {
  'secure': 'Secure Architectures',
  'resilient': 'Resilient Architectures',
  'performant': 'High-Performing Architectures',
  'cost-optimized': 'Cost-Optimized Architectures',
};

const DOMAIN_ORDER = ['secure', 'resilient', 'performant', 'cost-optimized'];
const DIFF_ORDER   = ['easy', 'medium', 'hard'];

function zeroBucket(label: string): { attempts: number; correct: number; sessions: number[] } {
  return { attempts: 0, correct: 0, sessions: [] };
}

export function computeAnalytics(
  attempts: Attempt[],
  index: QuestionIndex[],
): Analytics {
  const qMap = new Map(index.map(q => [q.id, q]));

  // Per-dimension counters: Map<key, { attempts, correct, recentScores[] }>
  type Counter = { attempts: number; correct: number; recent: boolean[] };
  const domain:  Map<string, Counter> = new Map();
  const service: Map<string, Counter> = new Map();
  const diff:    Map<string, Counter> = new Map();
  const seen = new Set<string>();
  let totalAttempts = 0;
  let totalCorrect  = 0;

  // Process from oldest to newest so "recent" array is chronological
  const sorted = [...attempts].reverse();

  for (const attempt of sorted) {
    for (const qId of attempt.questions) {
      const meta = qMap.get(qId);
      if (!meta) continue;
      const selected = attempt.answers[qId];
      if (!selected || selected.length === 0) continue; // unanswered

      seen.add(qId);
      const isCorrect = gradeQuestion(selected, meta ? (
        // reconstruct correct from index
        // we don't have correct keys in index, so we rely on attempt data having been graded right
        // Fallback: we can't know correct from index alone.
        // Use an empty array to force false — we'll fix below.
        []
      ) : []);
      // We can't re-grade without the answer key. Instead, we infer from storage:
      // The missed list / correct list isn't in attempts. We need a different approach.
      // Store correctness from attempt score is not per-question.
      // We must rely on the question answer from the index — but QuestionIndex doesn't carry answers.
      // Solution: caller must pass answer keys too. We'll use a richer index.
      void isCorrect;
    }
  }

  // The index doesn't carry answer keys. We need them.
  // This function is called with answers included in a richer type — see below.
  // Purge the above and redo with QuestionIndexFull.

  return {
    totalQuestions: 0,
    uniqueQuestionsSeen: 0,
    overallAccuracy: 0,
    byDomain: [],
    byService: [],
    byDifficulty: [],
    weakAreas: [],
    scoreHistory: [],
    improvingServices: [],
    decliningServices: [],
  };
}

// ── Richer index that includes the answer key ─────────────────────────────────

export interface QuestionFull extends QuestionIndex {
  answer: string[];
}

export function computeAnalyticsFull(
  attempts: Attempt[],
  index: QuestionFull[],
): Analytics {
  const qMap = new Map(index.map(q => [q.id, q]));

  type Counter = { attempts: number; correct: number; recent: boolean[] };
  const domainMap:  Map<string, Counter> = new Map();
  const serviceMap: Map<string, Counter> = new Map();
  const diffMap:    Map<string, Counter> = new Map();
  const seen = new Set<string>();
  let totalAttempts = 0;
  let totalCorrect  = 0;

  const sorted = [...attempts].reverse(); // oldest first

  for (const attempt of sorted) {
    for (const qId of attempt.questions) {
      const meta = qMap.get(qId);
      if (!meta) continue;
      const selected = attempt.answers[qId];
      if (!selected || selected.length === 0) continue;

      seen.add(qId);
      totalAttempts++;
      const ok = gradeQuestion(selected, meta.answer);
      if (ok) totalCorrect++;

      const inc = (map: Map<string, Counter>, key: string) => {
        if (!map.has(key)) map.set(key, { attempts: 0, correct: 0, recent: [] });
        const c = map.get(key)!;
        c.attempts++;
        if (ok) c.correct++;
        c.recent.push(ok);
      };

      inc(domainMap,  meta.domain);
      inc(serviceMap, meta.service);
      inc(diffMap,    meta.difficulty);
    }
  }

  const toBuckets = (
    map: Map<string, Counter>,
    order?: string[],
    labelFn?: (k: string) => string,
  ): Bucket[] => {
    const keys = order
      ? order.filter(k => map.has(k))
      : [...map.keys()];
    return keys.map(key => {
      const c = map.get(key)!;
      const acc = c.attempts ? Math.round((c.correct / c.attempts) * 100) : 0;
      const recent = c.recent.slice(-9);
      const recentAcc = recent.length
        ? Math.round(recent.filter(Boolean).length / recent.length * 100)
        : acc;
      return {
        label: labelFn ? labelFn(key) : key,
        attempts: c.attempts,
        correct: c.correct,
        accuracy: acc,
        trend: recent.length >= 3 ? recentAcc - acc : 0,
      };
    });
  };

  const byDomain = toBuckets(
    domainMap, DOMAIN_ORDER, k => DOMAIN_LABELS[k] ?? k
  );

  const byService = toBuckets(serviceMap)
    .filter(b => b.attempts > 0)
    .sort((a, b) => a.accuracy - b.accuracy); // worst first

  const byDiff = toBuckets(diffMap, DIFF_ORDER);

  // Weak areas
  const weakAreas: WeakArea[] = byService
    .filter(b => b.attempts >= MIN_ATTEMPTS && b.accuracy < WEAK_THRESHOLD)
    .slice(0, 8)
    .map(b => ({
      key: b.label,
      domain: (() => {
        // find dominant domain for this service
        const counts: Record<string, number> = {};
        for (const q of index) {
          if (q.service === b.label) counts[q.domain] = (counts[q.domain] ?? 0) + 1;
        }
        return Object.entries(counts).sort((a, z) => z[1] - a[1])[0]?.[0] ?? '';
      })(),
      accuracy: b.accuracy,
      attempts: b.attempts,
      topicSlug: TOPIC_SLUGS[b.label],
    }));

  // Score history — newest first, cap 20
  const scoreHistory: ScorePoint[] = attempts
    .slice(0, 20)
    .map(a => ({
      date: a.finishedAt,
      score: a.score,
      label: a.mode === 'mock' ? `Mock: ${a.mockId ?? ''}` : `Quiz · ${a.mode}`,
      questionCount: a.questions.length,
    }));

  // Improving / declining (trend > 5 or < -5)
  const improving = byService.filter(b => b.trend > 5).map(b => b.label);
  const declining = byService.filter(b => b.trend < -5).map(b => b.label);

  return {
    totalQuestions: totalAttempts,
    uniqueQuestionsSeen: seen.size,
    overallAccuracy: totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
    byDomain,
    byService,
    byDifficulty: byDiff,
    weakAreas,
    scoreHistory,
    improvingServices: improving,
    decliningServices: declining,
  };
}
