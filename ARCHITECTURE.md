# Visualcity — System Architecture

## 1. High-Level Pattern: The "Snapshot Flipbook" Model
Tracing and rendering are strictly decoupled. Execution happens once; playback reads a flat JSON array of self-contained frame snapshots.

```text
[User Code + Custom Input + Language]
                 │
                 ▼
      [POST /api/trace] (Backend)
        ├── Python: isolated subprocess running python_tracer.py (sys.settrace)
        ├── JS: instrumented/sandboxed runner (or vm timeout)
        └── C++ / Fallback: LLM structured JSON generator (badged AI Trace)
                 │
                 ▼
    [Universal Trace JSON Contract]
      meta + frames[] + algorithm + pseudocode + flowchart
                 │
        ┌────────┴─────────┐
        ▼                  ▼
 [React Studio]     [MySQL Revision Vault]
  Pure SVG +         Saves trace_json once
  Framer Motion      for zero-compute replay

## 2. Universal Trace JSON Contract
Canonical TypeScript source of truth: `client/src/types/trace.ts`.
Every tracer (Python subprocess, JS sandbox, C++ AI fallback) must emit this shape, and `dry_runs.trace_bundle` stores it verbatim.

- **`TraceBundle`**: `{ version: 1, meta, code, input, frames[], algorithm, pseudocode[], flowchart }`.
- **`TraceMeta`**: `{ title, topicSlug, language: 'cpp' | 'python' | 'javascript', engine: 'deterministic' | 'ai_beta', frameCount }`.
- **`TraceFrame`** (fully self-contained — rendering frame N never reads frame N−1):
  `{ stepIndex, line, watch: Record<string, TraceValue>, structures: TraceStructure[], events: TraceEvent[], why }`.
- **`TraceStructure`** — discriminated by `type` (`array`, `string`, `bits`, `stack`, `queue`, `hashmap`, `linked_list`, `tree`); each carries either `items`, `entries`, `nodes[...]` as a complete snapshot for that frame.
- **`TraceEvent`**: `{ op, target, value?, itemId?, toItem? }` with `op ∈ { push, pop, enqueue, dequeue, set, swap, compare, pointer, link, unlink, node_add, node_remove, call, return, mark }`.
- **Item identity:** every array/stack/queue/tree element carries a stable `itemId`. Never key elements by raw value — duplicates (e.g. `[4, 2, 4, 1]`) break swap animations.
- **Companions:** `TraceAlgorithm` = `{ goal, intuition, steps[], edgeCases[] }`; `TracePseudocodeLine` = `{ text, sourceLines[] }`; `TraceFlowchart` = `{ nodes[], edges[] }` rendered as pure SVG.