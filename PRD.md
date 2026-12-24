# Visualcity — Product Requirements Document (PRD)

## 1. Product Overview
**Name:** Visualcity  
**Tagline:** Visual simplicity for DSA dry runs.  
**Problem:** Instructors draw dynamic dry runs on an iPad by erasing and rewriting values, making concepts easy to grasp in the moment—but impossible to store and replay cleanly before an interview.  
**Solution:** A web application where learners paste DSA code in **C++**, **Python**, or **JavaScript**, run it against custom inputs, and get a saved, interactive **Dry Run**, **Algorithm**, **Pseudocode**, **Flowchart**, and **Revision Card** inside a tactile Vector Art notebook.

## 2. Target User & Goals
- Computer science students and interview candidates revising DSA problems.
- Primary workflow: Paste code → inspect live visual dry run → add a 2-line key takeaway → save to Library → replay instantaneously weeks later without re-executing code.

## 3. Supported Languages (v1)
- **Python** (deterministic tracing via `sys.settrace` with safety limits)
- **JavaScript** (deterministic AST/sandbox tracing or structured trace runner)
- **C++** (structured AI-assisted trace fallback matching the exact Trace JSON contract, clearly labeled `AI Trace (Beta)`)

## 4. Supported Topics (11 Syllabus Folders)
1. Sorting
2. Arrays
3. Hashing
4. Binary Search
5. Strings (Basic and Medium)
6. Recursion
7. Linked List
8. Bit Manipulation
9. Greedy Algorithms
10. Sliding Window / 2 Pointer
11. **Stack / Queues** *(Pinned default: `Learning now`)*

## 5. Core Features & Views
### 5.1 Home Page (`/`)
- Compact quick-start launcher: paste snippet + language toggle (`C++` | `Python` | `JS`) + `Visualize Code →`.
- **Currently Learning Spotlight**: `Stack / Queues` with preset launchers (*Valid Parentheses*, *Next Greater Element*, *Queue using Two Stacks*).
- **Topics Grid**: All 11 topics with minimal vector icons, saved counts, and last-revised date.
- **Recently Saved / Needs Revision** horizontal strip with quick `Replay` action.

### 5.2 Visualizer Studio (`/studio`)
Two-pane workspace with a sticky bottom playback transport bar:
- **Left Pane (38%):** Title input, Language switcher (`C++` | `Python` | `JS`), Topic dropdown, Code Editor with synced active-line highlight, collapsible Custom Input drawer, `Generate Visuals`, and `Save to Library`.
- **Right Pane (62%) — 5 Output Tabs:**
  1. **Dry Run** *(default)*: Dot-grid Vector Art canvas rendering live structures (`array`, `stack`, `queue`, `hashmap`, `linked_list`, `tree`), Watch Variables strip, and 1-line Step Explanation.
  2. **Algorithm**: Goal, Intuition, numbered plain-English steps, and Edge Cases.
  3. **Pseudocode**: Language-agnostic indented pseudocode; clicking a step highlights mapped code lines.
  4. **Flowchart**: Auto-generated crisp SVG vector flowchart with zoom/fit controls (`+`, `-`, `Fit`).
  5. **Revision Card**: Time/Space complexity badges, editable Key Pattern/Trick note, Common Mistakes checklist, and bookmarked steps from the dry run.
- **Bottom Transport Bar (60px, visible on Dry Run tab):** Step counter (`Step 4 / 18`), Bookmark Step note toggle, `|< Prev`, `Play / Pause`, `Next >|`, scrubber slider, speed toggle (`0.5x`, `1x`, `1.5x`, `2x`), and `Reset`.

### 5.3 Revision Library (`/library`)
- Filters: Topic (all 11), Language (`C++`, `Python`, `JS`), Difficulty (`Easy`, `Medium`, `Hard`), search query, and sort (`Recently Saved` / `Needs Revision`).
- Card/table rows exclude heavy `trace_json` blobs for instant load.
- Opens directly into Replay Mode with a `Mark Revised` button that updates `last_revised_at`.

## 6. Non-Functional Requirements
- **Zero-Compute Replay:** Saved visualizations replay directly from stored MySQL `JSON` columns.
- **Execution Safety:** Subprocess timeout (`3s`) and hard step limit (`MAX_STEPS = 250`) to prevent infinite loops from stalling the server.
- **Visual Clarity:** Pure SVG vector rendering, tabular numerals (`tabular-nums`), zero overlapping labels on zoom.
- **Pacing:** Built across unhurried phases (~1–2 weeks per major phase) with strict milestone verification.

## 7. Explicit Non-Goals (v1)
- No real-time multiplayer editing.
- No server-side unrestricted arbitrary shell execution.
- No heavy 3D/clay/pixel modes on the core data-structure canvas.
- No automatic scraping of external coding platforms.