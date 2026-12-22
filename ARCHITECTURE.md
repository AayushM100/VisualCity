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