# AWS SAA-C03 Study Site

A local-only, Docker-containerized study site for the **AWS Certified Solutions Architect – Associate (SAA-C03)** exam.

No backend, no database, no auth, no telemetry — all progress saved in `localStorage`.

![AWS SAA-C03 Study Site — App Screenshots](public/collage.png)

## What's Inside

| | |
|---|---|
| 📝 **419 practice questions** | Scenario-based, across all 4 SAA-C03 domains, with full explanations |
| 📚 **18 deep-dive topic notes** | VPC, IAM, EC2, S3, RDS, Lambda, ECS, Kinesis, and more — 200–500 lines each |
| 📋 **15 cheatsheets** | Key numbers, comparison tables, and exam traps on one screen |
| 🎯 **7 mock exams** | 3 full 65-question timed mocks + 4 domain-specific drills |
| 📊 **Progress analytics** | Per-service accuracy, weak area links, exam readiness bar |
| 🐳 **Docker support** | Dev with HMR, nginx for production |

## Quick Start

```bash
# Dev mode — hot-reload, edit content files live
docker compose up --build
# → http://localhost:4321

# Production mode — nginx serving the pre-built static output
docker compose --profile prod up --build
# → http://localhost:4321
```

Or without Docker:
```bash
npm install
npm run dev
# → http://localhost:4321
```

### Docker targets

| Command | Stage | Use case |
|---|---|---|
| `docker compose up` | `dev` (Node 20, Astro HMR) | Local study — edit `.md` files and see changes instantly |
| `docker compose --profile prod up` | `prod` (nginx static) | Sharing with others, zero Node overhead |

## Stack

| Layer | Technology |
|---|---|
| Framework | Astro 5 (file-based routing, content collections, MDX) |
| Islands | React 19 (quiz, mock, progress, dashboard) |
| Styling | Tailwind CSS 4 via `@tailwindcss/vite` |
| Validation | Zod (frontmatter schemas — fails loudly on typos) |
| MD rendering | marked (server-side, question stems + explanations) |
| Types | TypeScript strict mode |
| State | Browser `localStorage` |
| Runtime | Docker (Node 20 Alpine) |

## Project Structure

```
src/
├── content/
│   ├── config.ts          ← Zod schemas for all collections
│   ├── questions/         ← One .md per question (72 seeded)
│   ├── topics/            ← Service deep-dives (folder per topic)
│   ├── cheatsheets/       ← One-screen references (12 seeded)
│   ├── mocks/             ← Timed exam definitions (5 seeded)
│   ├── about/             ← Exam overview
│   └── links/             ← External resources
├── components/
│   ├── QuizEngine.tsx     ← Quiz with filter/starred/missed modes
│   ├── MockEngine.tsx     ← Timed exam with countdown
│   ├── Dashboard.tsx      ← Progress summary
│   ├── ProgressPanel.tsx  ← Attempt list, export, import
│   └── ...Astro components
├── lib/
│   ├── storage.ts         ← Typed localStorage wrapper
│   ├── scoring.ts         ← Grading helpers
│   └── export.ts          ← Markdown + JSON export/import
├── layouts/
├── pages/
└── styles/
    └── globals.css        ← Tailwind 4 + design system
```

## Adding Content

### Add a Question

Create `src/content/questions/my-question.md`:

```yaml
---
id: "my-q-001"
domain: "secure"           # secure | resilient | performant | cost-optimized
service: "IAM"
difficulty: "medium"        # easy | medium | hard
type: "single"             # single | multi
options:
  A: "First option"
  B: "Second option"
  C: "Third option"
  D: "Fourth option"
answer: ["B"]               # always an array, even for single
tags: ["iam", "roles"]
---

A company needs to do X. Which solution is MOST secure?

### Explanation

**B is correct.** Because...

**A is wrong** because...
**C is wrong** because...
**D is wrong** because...
```

### Add a Topic

Create a folder `src/content/topics/my-service/` with one or more `.md` files.

The file with the **lowest `order`** carries topic-level metadata:

```yaml
---
title: "Section Title"
order: 0
topicTitle: "My Service Deep Dive"
topicDomain: "secure"
topicService: "MyService"
topicOrder: 99
topicSummary: "One-line summary for the topic card."
topicTags: ["tag1", "tag2"]
---
```

Additional sections only need:
```yaml
---
title: "Another Section"
order: 1
---
```

### Add a Cheatsheet

Create `src/content/cheatsheets/my-cheatsheet.md`:

```yaml
---
title: "My Cheatsheet"
domain: "secure"
order: 99
summary: "Quick reference for X."
---
```

### Add a Mock Exam

Create `src/content/mocks/my-mock.md`:

```yaml
---
id: "my-mock"
title: "My Custom Mock"
durationMinutes: 60
passingScorePercent: 72
shuffle: true
questions:
  - "sec-001"
  - "sec-002"
  # ... question IDs
---
```

If a referenced question ID doesn't exist, a warning is shown (not a crash).

### Add Links

Create `src/content/links/my-link.md`:

```yaml
---
title: "Link Title"
category: "Category Name"
order: 1
url: "https://example.com"
description: "Optional description."
---
```

## Repurpose for Another Certification

1. Delete all files in `src/content/questions/`, `topics/`, `cheatsheets/`, `mocks/`
2. Update `about/` with the new exam details
3. Update `links/` with relevant resources
4. Update domain names in `src/content/config.ts` (the `DomainEnum`)
5. Update domain labels/colors in components as needed
6. Start adding your new content following the schemas above

The engine (quiz, mock, progress, export) works with any content that matches the Zod schemas.

## Data & Export

- **All progress** (attempts, starred questions, missed questions) lives in `localStorage`
- **Export JSON:** Progress → Export JSON backup (downloads a `.json` file)
- **Import JSON:** Progress → Import JSON (restore from a backup)
- **Export Markdown:** Progress → click ↓ MD on any attempt
- **Reset:** Progress → Reset Everything

## Development

```bash
# Type check
npm run check

# Build (static)
npm run build

# Preview production build
npm run preview
```

## License

This is a personal study tool. AWS service names and concepts are trademarks of Amazon Web Services.
