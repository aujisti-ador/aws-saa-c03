import { defineCollection, z } from 'astro:content';

// ── Shared enums ───────────────────────────────────────────────────────────────

const DomainEnum = z.enum(['secure', 'resilient', 'performant', 'cost-optimized']);
const OptionKeyEnum = z.enum(['A', 'B', 'C', 'D', 'E']);

// ── questions/ ────────────────────────────────────────────────────────────────
// One .md file per question. Body = question stem + ### Explanation section.

const questions = defineCollection({
  type: 'content',
  schema: z.object({
    id: z.string().min(1),
    domain: DomainEnum,
    service: z.string().min(1),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    type: z.enum(['single', 'multi']),
    options: z.record(OptionKeyEnum, z.string()),
    answer: z.array(OptionKeyEnum).min(1),
    tags: z.array(z.string()).default([]),
  }),
});

// ── topics/ ───────────────────────────────────────────────────────────────────
// Topics live in named sub-folders. The file with the lowest `order` number
// carries topic-level metadata (topicTitle, topicDomain, etc.). Other section
// files in the same folder only need `title` + `order`.
// We use a union so both variants validate cleanly.

const topics = defineCollection({
  type: 'content',
  schema: z.union([
    // Section files (non-root)
    z.object({
      title: z.string().min(1),
      order: z.number().int().min(0),
      // topic-level fields absent → this is a section
      topicTitle: z.undefined().optional(),
    }),
    // Root file (lowest order) — carries topic-level metadata
    z.object({
      title: z.string().min(1),
      order: z.number().int().min(0),
      topicTitle: z.string().min(1),
      topicDomain: DomainEnum,
      topicService: z.string().min(1),
      topicOrder: z.number().int().min(0),
      topicSummary: z.string().min(1),
      topicTags: z.array(z.string()).default([]),
    }),
  ]),
});

// ── cheatsheets/ ──────────────────────────────────────────────────────────────

const cheatsheets = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    domain: DomainEnum,
    order: z.number().int().min(0),
    summary: z.string().min(1),
  }),
});

// ── mocks/ ────────────────────────────────────────────────────────────────────
// Data-only: id, title, durationMinutes, passingScorePercent, shuffle, questions[]

const mocks = defineCollection({
  type: 'content',
  schema: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    durationMinutes: z.number().int().positive(),
    passingScorePercent: z.number().min(0).max(100),
    shuffle: z.boolean().default(true),
    questions: z.array(z.string()).min(1),
  }),
});

// ── about/ ────────────────────────────────────────────────────────────────────

const about = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    order: z.number().int().min(0),
  }),
});

// ── links/ ────────────────────────────────────────────────────────────────────

const links = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    category: z.string().min(1),
    order: z.number().int().min(0),
    url: z.string().url(),
    description: z.string().optional(),
  }),
});

export const collections = {
  questions,
  topics,
  cheatsheets,
  mocks,
  about,
  links,
};
