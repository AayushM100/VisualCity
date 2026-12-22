# Visualcity design specification
 
Version 1.0
 
## 1. Product
 
Visualcity turns a DSA solution and its input into an animated dry run that can be saved and replayed.
 
- **User:** a student preparing for coding interviews.
- **Problem:** an instructor's iPad dry run, with values erased and rewritten, is easy to follow but hard to keep.
- **Job:** paste code, watch it run, save it, and revise the whole problem from the visuals.
- **Languages:** C++, Python, JavaScript.
 
### Principles
 
1. **The dry run is the product.** Everything else stays quiet so the canvas can be read.
2. **Change leaves a trace.** An updated value is struck through and rewritten, so the learner sees both old and new.
3. **Color always means something.** No decorative color.
4. **Every step explains why**, not only what.
5. **A replay never changes.** A saved trace looks the same months later.
 
## 2. Visual identity
 
A tactile engineering notebook, or living iPad whiteboard. Crisp vector shapes, thin solid borders, flat surfaces and generous space.
 
**Never use:** neon mesh gradients, heavy drop shadows, glassmorphism, 3D renders, stock illustrations or emoji as icons.
 
### 2.1 Color tokens
 
| Token | Value | Use |
|---|---|---|
| `--canvas` | `#FAF8F5` | Page background |
| `--grid` | `#E7E5E4` | 1px dots every 20px |
| `--paper` | `#FFFFFF` | Cards, panes, nodes |
| `--line` | `#D6D3D1` | 1px borders |
| `--ink` | `#1C1917` | Headings, code, active borders |
| `--ink-2` | `#57534E` | Metadata, inactive tabs |
| `--ghost` | `#78716C` | Struck-through old values |
 
| Accent | Stroke | Soft fill | Text on fill | Meaning |
|---|---|---|---|---|
| Cobalt | `#2563EB` | `#DBEAFE` | `#1D4ED8` | Pointer A, push, active navigation |
| Vermilion | `#DC2626` | `#FEE2E2` | `#B91C1C` | Pointer B, pop, dequeue, removal |
| Amber | `#D97706` | `#FEF3C7` | `#92400E` | Current step, comparison |
| Emerald | `#059669` | `#D1FAE5` | `#047857` | Swapped, matched, done, revised |
 
Color is never the only signal. Pointers carry names, removals use a dashed outline, matches get a check mark, and comparisons get a double outline.
 
### 2.2 Typography
 
- **UI and headings:** Plus Jakarta Sans, falling back to Inter, then `system-ui`.
- **Code, values, indices, complexity:** JetBrains Mono with `font-variant-numeric: tabular-nums`.
 
| Style | Size / line height | Weight |
|---|---|---|
| Display (Home headline) | 36 / 44 | 700 |
| Page title | 24 / 32 | 700 |
| Section title | 18 / 26 | 600 |
| Body | 15 / 24 | 400 |
| Meta | 13 / 18 | 500 |
| Code | 14 / 22 | 400 |
| Canvas value | 18 / 24 | 600 |
| Canvas index | 12 / 16 | 400 |
 
Use sentence case throughout. Code keywords in pseudocode are the only all-caps text.
 
### 2.3 Shape and space
 
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 4px for array cells, 8px for controls, 12px for panes and cards, full for pills and tree nodes.
- Borders: 1px `--line` at rest, 2px for active canvas elements.
- Depth comes from borders. Cards have no shadow.
- Icons: 24px grid, 1.5px stroke, round caps, single color.
 
### 2.4 Logo
 
Two connected node squares forming a clean V, followed by the wordmark “Visualcity” in Plus Jakarta Sans 700.
 
## 3. The signature: erase and rewrite
 
This is what makes Visualcity different from a generic algorithm animator. It copies the instructor's hand.
 
When a value changes:
 
1. The cell gets an amber outline.
2. A slightly hand-drawn pencil stroke crosses the old value (150ms).
3. The old value shrinks and moves above the cell in `--ghost`, still struck through.
4. The new value writes into the cell (200ms).
5. The outline settles back to `--line`.
 
```
  before        during          after
                                  5̶
 ┌─────┐       ┌─────┐        ┌─────┐
 │  5  │  -->  │  5̶  │  -->   │  2  │
 └─────┘       └─────┘        └─────┘
```
 
- The canvas shows the last two old values per cell. Hovering or tapping shows the full history.
- A **History ink** toggle hides ghost values for a clean view.
- Variables in the watch strip follow the same rule: `top: 1̶ 2`.
- Hand-drawn strokes are used only for this and for user bookmarks. All structures stay geometrically crisp.
 
## 4. Motion
 
| Event | Motion | Duration at 1x |
|---|---|---|
| Pointer moves | Slides along the track | 250ms |
| Swap | Two cells travel on opposite arcs | 400ms |
| Push / enqueue | Item enters from the open end | 300ms |
| Pop / dequeue | Dashed vermilion outline, then exits | 300ms |
| Node created | Edge draws first, node follows | 350ms |
| Recursive return | Value travels up the edge to the parent | 400ms |
| Match | Emerald fill and check mark | 250ms |
 
- Easing: `cubic-bezier(0.2, 0, 0, 1)`.
- Speed controls divide all durations.
- Elements keep a stable identity, so they move and never redraw from scratch.
- Stepping backward reverses the change.
- Scrubbing jumps to the state with no animation.
- With `prefers-reduced-motion`, states change instantly and ghost values still appear.
- Nothing outside the canvas animates on its own.
 
## 5. Navigation shell
 
### 5.1 Top bar (56px, fixed)
 
```
┌──────────────────────────────────────────────────────────────────────┐
│ [V] Visualcity   [ Search problems, topics, or patterns  ⌘K ]        │
│                               Home   Studio   Library   [+ New trace]│
└──────────────────────────────────────────────────────────────────────┘
```
 
The active link is cobalt with a 2px underline. `Ctrl K` replaces `⌘K` outside macOS.
 
### 5.2 Topic sidebar (240px, Home and Library)
 
Collapsible folder rows with a saved count on the right:
 
Sorting, Arrays, Hashing, Binary Search, Strings (Basic and Medium), Recursion, Linked List, Bit Manipulation, Greedy Algorithms, Sliding Window / 2 Pointer, Stack / Queues.
 
Stack / Queues is pinned first with a small “Learning now” pill. The user can move the pill to another topic.
 
Collapsed width is 64px and shows icons with tooltips.
 
## 6. Home (`/`)
 
```
┌─────────┬────────────────────────────────────────────────┐
│ Topics  │ Turn any C++, Python, or JS solution into a    │
│         │ visual notebook.                               │
│         │ ┌────────────────────────────────────────────┐ │
│         │ │ 3-line code preview      [C++ | Py | JS]   │ │
│         │ │                          [Visualize Code →]│ │
│         │ └────────────────────────────────────────────┘ │
│         │ ┌ Learning now: Stack / Queues ──────────────┐ │
│         │ │ (preset) (preset) (preset)                 │ │
│         │ └────────────────────────────────────────────┘ │
│         │ Topics: 3 or 4 column grid                     │
│         │ Needs revision: horizontal row                 │
└─────────┴────────────────────────────────────────────────┘
```
 
Content is left aligned, with a maximum width of 1120px.
 
**Quick paste.** “Visualize Code →” opens Studio with the code and language filled in.
 
**Learning spotlight.** Presets: Valid Parentheses, Next Greater Element, Queue using Two Stacks. Each opens Studio with code and input ready.
 
**Topic cards.** Icon, name, saved count, last revised. Example: “4 saved, revised 2 days ago”. Empty: “Nothing saved yet”.
 
**Revision cards.** Problem title, topic pill, language badge, time and space complexity, Replay button.
 
## 7. Studio (`/studio`)
 
The sidebar is hidden to give the canvas room.
 
```
┌──────────────────────┬─────────────────────────────────────────┐
│ Title                │ Dry run  Algorithm  Pseudocode          │
│ [C++|Py|JS] [Topic]  │ Flowchart  Revision card                │
│ ┌──────────────────┐ │ i  curr  top          History ink [on]  │
│ │ Code editor      │ │ ┌─────────────────────────────────────┐ │
│ │ (65%)            │ │ │  dot-grid canvas                    │ │
│ └──────────────────┘ │ └─────────────────────────────────────┘ │
│ Custom input (35%)   │ Why this step: one line                 │
│ [Generate Visuals]   │                                         │
├──────────────────────┴─────────────────────────────────────────┤
│ Step 4/18  Bookmark    |<  Play  >|  ──●────   1x    Reset     │
└────────────────────────────────────────────────────────────────┘
        38%                              62%
```
 
### 7.1 Code and input pane
 
- Editable problem title.
- Segmented language switcher. It selects the language of the pasted code and does not translate it.
- Topic dropdown, auto-suggested from the code.
- CodeMirror-style editor with line numbers. The executing line has an amber strip.
- Collapsible input drawer, for example `s = "({[]})"` or `nums = [2, 7, 11, 15], target = 9`.
- **Generate Visuals** creates the dry run, algorithm, pseudocode and flowchart.
- **Save to Library** appears after generation and changes to “Saved”.
 
If code or input changes after generation, show: “Visuals are out of date. Generate again.”
 
### 7.2 Dry run tab
 
- Watch strip above the canvas: only variables that matter, at most six visible.
- One-line explanation below: the reason for the step. Example: “`]` closes the latest open bracket, so pop `[`.”
- Canvas controls: zoom in, zoom out, fit, history ink.
- Clicking a code line jumps to the next step that runs it.
 
### 7.3 Algorithm tab
 
Numbered plain-English steps under four headings: Goal, Intuition, Step by step, Edge cases to remember.
 
### 7.4 Pseudocode tab
 
Indented and language-agnostic, with bold keywords (`WHILE`, `IF`, `PUSH`, `POP`). Clicking a line highlights the matching source lines.
 
### 7.5 Flowchart tab
 
SVG on the dot grid. Pills for start and end, rectangles for processes, diamonds for decisions, elbow arrows labeled Yes and No. Zoom in, zoom out and fit. The current node is amber and follows playback.
 
### 7.6 Revision card tab
 
One screen: time and space complexity, editable “Key pattern” note, “Common mistakes” checklist, and bookmarked steps as thumbnails that jump to that step.
 
### 7.7 Transport bar (60px, Dry run tab)
 
- Left: step counter and **Bookmark step**, with an optional note.
- Center: previous, play or pause, next, and a scrubber with bookmark ticks.
- Right: 0.5x, 1x, 1.5x, 2x, and Reset.
 
| Key | Action |
|---|---|
| Space | Play or pause |
| Left / Right | Previous or next step |
| B | Bookmark step |
| F | Fit canvas |
 
Shortcuts are inactive while typing in the editor or an input.
 
## 8. Library (`/library`)
 
Filters: topic, language, difficulty (Easy, Medium, Hard). Sort by Recently saved or Needs revision.
 
Each row shows problem name, topic, language, complexity, one-line key insight and last revised date.
 
Clicking a row opens **Replay mode**: canvas 70%, code pane 30%, with a **Mark revised** button.
 
A problem needs revision when it has not been revised for 7 days. Sort the oldest first.
 
## 9. Visual grammar by topic
 
| Topic | Structures on canvas | Key motion | Icon |
|---|---|---|---|
| Sorting | Bars with values and indices | Arc swaps, sorted region turns emerald | Rising bars |
| Arrays | Indexed cells, named pointers | Pointer slides, value rewrites | Three boxes |
| Hashing | Array beside a key-value table | Key travels into its slot | Key and slot |
| Binary Search | Array with low, mid, high | Discarded half fades and is hatched | Split bar |
| Strings | Character cells, frequency table | Window marks and counter updates | Letter cells |
| Recursion | Call tree plus call stack | Branches grow, returns travel up | Branching tree |
| Linked List | Nodes with next arrows | Arrows detach and reconnect | Two linked nodes |
| Bit Manipulation | Rows of bits with place values | Columns compare, bits flip | 0 and 1 cells |
| Greedy | Candidates on a timeline or list | Chosen turns emerald, rejected gets crossed | Check on a path |
| Sliding Window / 2 Pointer | Array with a bracket window | Window stretches and shrinks | Bracketed cells |
| Stack / Queues | Vertical stack, horizontal queue | Push and pop at TOP, FRONT and REAR move | Stacked frames |
 
### 9.1 Layout rules
 
- The main structure sits in the center, helper structures to its right, output below.
- Labels never overlap. Pointers that share a cell stack vertically.
- Large inputs scroll or zoom. Cells never shrink below 32px.
- Trees lay out top down and collapse finished subtrees beyond 40 visible nodes.
 
### 9.2 Stack / Queues reference screens
 
**Valid Parentheses**, input `({[]})`:
 
```
input:  (   {   [   ]   }   )
                    ▲ i = 3
 
        │       │
        │   [   │ ◄ TOP   popping
        │   {   │
        │   (   │
        └───────┘
```
 
| Step | Character | Action | Stack after (bottom to top) |
|---|---|---|---|
| 1 | `(` | Push | `(` |
| 2 | `{` | Push | `( {` |
| 3 | `[` | Push | `( { [` |
| 4 | `]` | Match, pop | `( {` |
| 5 | `}` | Match, pop | `(` |
| 6 | `)` | Match, pop | empty |
| End | none | Return true | empty |
 
**Next Greater Element:** input array on top, monotonic stack in the middle, answer array below starting at `-1`. Each resolved answer uses erase and rewrite.
 
**Queue using Two Stacks:** `in` stack on the left, `out` stack on the right. During a transfer, items move one at a time in an arc so the order reversal is visible.
 
## 10. States and messages
 
| State | What the user sees |
|---|---|
| Empty canvas | “Paste a solution and an input, then generate visuals.” |
| Generating | Progress by stage: Running code, Drawing steps |
| Syntax or runtime error | Error text, highlighted line, and the steps that ran before it |
| Too many steps | “This run passes 500 steps. Try a smaller input.” |
| Unsupported structure | Watch strip and code highlight still play, with a note |
| Empty library | “Save a dry run to revise it here.” and a New trace button |
| Save failed | “Could not save. Your dry run is still here. Try again.” |
 
## 11. Responsive and accessibility
 
| Width | Layout |
|---|---|
| 1200px and up | Full layout |
| 768 to 1199px | Sidebar collapsed; Studio panes 40 / 60 |
| Below 768px | Code and Canvas as two tabs; transport fixed at bottom |
 
Phones are built for replay: swipe or tap to step, with large controls.
 
- Text contrast of at least 4.5:1.
- Touch targets of at least 44px.
- Visible 2px cobalt focus ring.
- Every action works from the keyboard.
- The step explanation is announced to screen readers.
 
## 12. How it works underneath
 
### 12.1 Pipeline
 
```
code + input → run in sandbox → record events → trace JSON → renderer
                                                     ↘ AI writes explanations
```
 
**Values on the canvas must come from real execution.** AI may write explanations, algorithm text, pseudocode and complexity estimates. It must not invent the states of the dry run.
 
- Python: tracing with `sys.settrace`, which can run in the browser through Pyodide.
- JavaScript: instrument the code and run it in a Web Worker.
- C++: compile and trace in an isolated server sandbox. This is the hardest of the three.
- All runs have time and memory limits and no network access.
 
Label complexity as an estimate and let the user edit it.
 
### 12.2 Trace format
 
```json
{
  "version": 1,
  "problem": { "title": "Valid Parentheses", "topic": "stack-queue", "language": "python" },
  "code": "...",
  "input": { "s": "({[]})" },
  "structures": [
    { "id": "st", "type": "stack", "label": "stack" },
    { "id": "s", "type": "string", "label": "s", "values": ["(", "{", "[", "]", "}", ")"] }
  ],
  "steps": [
    {
      "line": 8,
      "events": [{ "op": "pop", "target": "st", "value": "[" }],
      "watch": { "i": 3, "ch": "]" },
      "why": "] closes the latest open bracket, so pop [."
    }
  ]
}
```
 
Event types: `push`, `pop`, `enqueue`, `dequeue`, `set`, `swap`, `compare`, `pointer`, `link`, `unlink`, `node_add`, `node_remove`, `call`, `return`, `mark`.
 
A saved problem stores the whole trace, notes, bookmarks, explanations and revision date.
 
## 13. Implementation
 
- React and TypeScript.
- SVG for all structures; Motion for transitions.
- CodeMirror 6 for the editor.
- A tree layout library such as `d3-hierarchy` for recursion and trees.
- IndexedDB for the first version, with JSON export as a backup. Accounts and sync come later.
 
Components: `TopBar`, `TopicSidebar`, `QuickPaste`, `TopicCard`, `RevisionCard`, `CodePane`, `InputDrawer`, `OutputTabs`, `DryRunCanvas`, `WatchStrip`, `StepExplanation`, `TransportBar`, `LibraryFilters`, `ProblemRow`.
 
Renderers: `ArrayView`, `StackView`, `QueueView`, `ListView`, `TreeView`, `TableView`, `BitsView`.
 
## 14. Build order
 
1. Design tokens, top bar and Studio layout.
2. Array and stack renderers driven by a hand-written trace.
3. Playback controls and erase and rewrite.
4. Python execution and tracing.
5. Save, Library and Replay mode.
6. Home and the remaining tabs.
7. JavaScript, then C++.
8. The remaining topic renderers.
 
**Version 1 is done when** a user can paste a Python Valid Parentheses solution, watch a correct dry run, bookmark a step, save it, and replay it after reloading the page.
 
## 15. Prompt for the builder
 
> Read this design.md fully. Build step 1 and step 2 of section 14 only. Follow the tokens in section 2 and the erase-and-rewrite behavior in section 3 exactly. Use the Valid Parentheses trace from section 9.2. Do not add gradients, shadows, glass effects or features that are not in this file. Stop and show me the result before continuing.