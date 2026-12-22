# Visualcity

**Visual simplicity for DSA dry runs.**

Visualcity turns pasted **C++**, **Python**, or **JavaScript** solutions into saved, interactive visual notebooks. Instead of watching a dry run once on a whiteboard and forgetting how the pointers moved a week later, Visualcity captures every step as a replayable snapshot—alongside plain-English algorithms, pseudocode, SVG flowcharts, and interview revision cards stored in MySQL.

---

## Table of Contents
- [Why Visualcity](#why-visualcity)
- [Key Features](#key-features)
- [Supported Topics & Languages](#supported-topics--languages)
- [How It Works (Snapshot Flipbook Architecture)](#how-it-works-snapshot-flipbook-architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [API Overview](#api-overview)
- [Execution Safety & Guardrails](#execution-safety--guardrails)
- [Documentation](#documentation)
- [Roadmap](#roadmap)
- [License](#license)

---

## Why Visualcity

Solving a DSA problem during a lecture is easy when someone erases and rewrites variables on an iPad. Revising that same intuition the night before an interview is hard when all you have left is 40 lines of static code.

Visualcity bridges that gap:
1. **Paste & Trace:** Enter your code and a small test case.
2. **Inspect & Annotate:** Scrub forward and backward through every pointer movement, stack push/pop, and variable mutation, and bookmark the exact step where the key insight clicks.
3. **Save & Replay Instantly:** Store the complete trace in your personal Revision Library and replay it anytime with zero code re-execution.

---

## Key Features

### 1. Home Desk (`/`)
- **Quick-Start Launcher:** Paste a snippet, pick `C++`, `Python`, or `JavaScript`, and jump straight into the Studio.
- **Currently Learning Spotlight:** Quick-launch presets for your active focus topic (**Stack / Queues**).
- **11-Topic Syllabus Grid:** Track saved dry runs and last-revised dates across your core DSA curriculum.
- **Needs Revision Strip:** Surface older problems ready for a quick refresher.

### 2. Visualizer Studio (`/studio`)
A split-pane workspace with a synced code editor on the left and five structured learning tabs on the right:
- **Dry Run:** Crisp Vector Art visualizations on a dot-grid canvas (`Array`, `Stack`, `Queue`, `HashMap`, `Linked List`, `Binary Tree`), a live watch-variables strip, step explanations, and a sticky playback bar (`Play/Pause`, `Prev/Next`, scrubber, `0.5x–2x` speed, and step bookmarks).
- **Algorithm:** Plain-English breakdown covering Goal, Intuition, step-by-step logic, and edge cases.
- **Pseudocode:** Language-agnostic indented pseudocode where clicking any line highlights its matching source lines.
- **Flowchart:** Auto-generated pure SVG flowchart with zoom and fit controls.
- **Revision Card:** Time/space complexity badges, an editable key-insight note, a common-mistakes checklist, and bookmarked steps that jump straight back to that frame in the dry run.

### 3. Revision Library (`/library`)
- Filter saved problems by **Topic**, **Language**, **Difficulty**, or search query.
- Sort by **Recently Saved** or **Needs Revision**.
- Metadata-only list queries keep the library fast—full trace JSON is fetched only when you open a problem in Replay Mode.

---

## Supported Topics & Languages

### Languages
| Language | Execution Engine | Status |
| :--- | :--- | :--- |
| **Python** | Deterministic `sys.settrace` subprocess | Primary |
| **JavaScript** | Structured/sandboxed runner | Supported |
| **C++** | Structured AI-assisted Trace JSON (`ai_beta`) | Beta |

### Syllabus Topics (11)
- Sorting
- Arrays
- Hashing
- Binary Search
- Strings (Basic and Medium)
- Recursion
- Linked-List
- Bit Manipulation
- Greedy Algorithms
- Sliding Window / 2 Pointer
- **Stack / Queues** *(Default Focus)*

---

## How It Works (Snapshot Flipbook Architecture)

Visualcity strictly separates **code tracing** from **visual rendering**. Rather than mutating the UI while code executes, the backend captures a flat array of self-contained frame snapshots matching a single `TraceBundle` JSON contract:

```text
[User Code + Input + Language]
              │
              ▼
   [POST /api/trace] (Sandboxed)
   Captures line numbers, variables, & structures
              │
              ▼
   [Universal TraceBundle JSON]
   meta · frames[] · algorithm · pseudocode · flowchart
              │
      ┌───────┴────────┐
      ▼                ▼
[React + SVG UI]  [MySQL Vault]
 Instant playback  Zero-compute replay
```

- **Instant backward scrubbing:** Stepping from Frame 14 back to Frame 3 simply renders `frames[3]`.
- **Duplicate-safe animations:** Every array/stack/queue element carries a stable `itemId`, preventing Framer Motion `layoutId` collisions when values repeat (e.g., `[4, 2, 4, 1]`).
- **Tactile Vector Art UI:** Designed like an engineering notebook—warm off-white dot-grid paper (`#FAF8F5`), crisp hairline borders (`#D6D3D1`), tabular monospace numerals (`JetBrains Mono`), and high-contrast semantic accents for pointers and mutations.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion (`motion/react`), CodeMirror 6, `lucide-react`, `d3-hierarchy` (tree coordinates only), `zod`
- **Backend:** Node.js, Express, TypeScript, `mysql2/promise`, `zod`, `cors`, `dotenv`
- **Database:** MySQL 8.x (`JSON` storage for `trace_bundle`, indexed metadata columns)
- **Tracer:** Python 3 (`sys.settrace` emitting structured JSON to `stdout`)
- **Quality & Tooling:** TypeScript strict mode, ESLint (`eslint-plugin-react-hooks`)

---

## Repository Structure

```text
visualcity/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── components/
│       │   ├── layout/      # TopNav, TopicSidebar, AppShell
│       │   ├── studio/      # CodePane, InputDrawer, PlaybackBar, VariableWatch
│       │   ├── tabs/        # DryRun, Algorithm, Pseudocode, Flowchart, RevisionCard
│       │   └── visualizers/ # Array, Stack, Queue, HashMap, LinkedList, Tree
│       ├── data/            # 11 syllabus topics & hardcoded JSON fixtures
│       ├── hooks/           # usePlayback, useDryRuns
│       ├── pages/           # HomePage, StudioPage, LibraryPage
│       └── types/           # trace.ts, dryRun.ts
├── server/                  # Express + MySQL backend
│   └── src/
│       ├── config/          # env.ts, db.ts (MySQL pool)
│       ├── routes/          # trace.ts, dryRuns.ts
│       ├── services/        # tracerService.ts, aiCompanionService.ts
│       ├── tracers/         # python_tracer.py, js_tracer.ts
│       └── db/              # schema.sql
├── PRD.md
├── ARCHITECTURE.md
├── SCHEMA.md
├── API_CONTRACT.md
├── DESIGN.md
├── CLAUDE.md
├── AGENTS.md
└── SKILLS.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- **MySQL** 8.x
- **Python** 3.10+ (for deterministic Python tracing)

### 1. Clone the repository
```bash
git clone [https://github.com/](https://github.com/)<your-username>/visualcity.git
cd visualcity
```

### 2. Initialize the MySQL database
```bash
mysql -u root -p < server/src/db/schema.sql
```
This creates the `visualcity` database, `topics`, `dry_runs`, and `step_notes` tables, and seeds all 11 syllabus topics.

### 3. Configure environment variables
Copy `.env.example` to `.env` in both `server/` and `client/`:

```env
# server/.env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=visualcity
PYTHON_BIN=python
# Optional: enables AI Trace (Beta) for C++ and richer companion notes
LLM_API_KEY=
```

```env
# client/.env
VITE_API_URL=http://localhost:4000/api
```

### 4. Install dependencies & run
```bash
# Terminal 1 — Backend
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

Open the app at `http://localhost:5173`. The API runs at `http://localhost:4000/api`.

### Typecheck & Lint
```bash
# Client
npm run lint --prefix client
npx tsc --noEmit -p client/tsconfig.json

# Server
npx tsc --noEmit -p server/tsconfig.json
```

---

## API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and MySQL connectivity check |
| `GET` | `/api/topics` | All 11 syllabus topics with saved counts |
| `POST` | `/api/trace` | Run code against custom input and return a transient `TraceBundle` |
| `POST` | `/api/dry-runs` | Save a finalized dry run to MySQL |
| `GET` | `/api/dry-runs` | List saved metadata (supports topic, language, difficulty, search, sort) |
| `GET` | `/api/dry-runs/:id` | Fetch a full saved dry run including `traceBundle` and `stepNotes` |
| `PATCH` | `/api/dry-runs/:id` | Update title, key insight, complexities, or mistakes checklist |
| `PATCH` | `/api/dry-runs/:id/revise` | Update `last_revised_at` timestamp |
| `PUT` | `/api/dry-runs/:id/notes` | Upsert a bookmark note on a specific step index |
| `DELETE` | `/api/dry-runs/:id` | Delete a saved dry run |

Full request/response contracts are documented in [`API_CONTRACT.md`](./API_CONTRACT.md).

---

## Execution Safety & Guardrails

- **Isolated Subprocess:** User Python code runs in a spawned child process—never inside the main Express event loop.
- **Time & Step Limits:** Execution is terminated at `3000ms` (`408 Request Timeout`), stdout is capped at `2MB`, and traces cap at `MAX_STEPS = 250` with a clear truncation notice recommending smaller inputs (4–7 elements).
- **Cycle Protection:** Linked list and binary tree serializers track visited object `id()`s so cyclic structures never hang the tracer.

---

## Documentation

| File | Purpose |
| :--- | :--- |
| [`PRD.md`](./PRD.md) | Product scope, user workflows, and non-goals |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Snapshot Flipbook architecture and `TraceBundle` TypeScript contract |
| [`SCHEMA.md`](./SCHEMA.md) | MySQL schema, indexes, and topic seed data |
| [`API_CONTRACT.md`](./API_CONTRACT.md) | REST endpoints, payloads, and HTTP status codes |
| [`DESIGN.md`](./DESIGN.md) | Color tokens, typography, dot-grid aesthetic, and SVG visual rules |

---

## Roadmap

- [x] Product spec, architecture, schema, and design system
- [ ] Phase 0 — Monorepo scaffolding & design tokens
- [ ] Phase 1 — App shell, Home page & Revision Library UI
- [ ] Phase 2 — Studio workspace & Stack / Queue / Array visualizers
- [ ] Phase 3 — Algorithm, Pseudocode, Flowchart & Revision Card tabs
- [ ] Phase 4 — MySQL persistence & saved revision vault
- [ ] Phase 5 — Live `POST /api/trace` engine (Python, JS, C++ Beta)
- [ ] Phase 6 — Linked List & Binary Tree visualizers + keyboard shortcuts

---

## License

MIT License. Built for personal learning and interview preparation.