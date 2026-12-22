# SKILLS.md — Recommended Claude Code Plugins & Workflows

## 1. Installed / Recommended Skills
- **`frontend-design` plugin (`frontend-design@claude-plugins-official`)**
  - Invoke when scaffolding `HomePage`, `StudioPage`, `LibraryPage`, and the SVG visualizers so layouts stay crisp, tactile, and aligned with `DESIGN.md` rather than generic SaaS templates.
  - Install command (if not already active): `/plugin install frontend-design@claude-plugins-official`
- **ESLint (`eslint-plugin-react-hooks`)**
  - Run after every React phase to catch dependency loops and stale closures early.

## 2. Reusable Project Workflows
- **UI Verification Pass:** Compare rendered screens against `DESIGN.md` color tokens (`#FAF8F5`, `#1C1917`, `#D6D3D1`), dot-grid visibility, `tabular-nums`, and zero neon/shadow creep.
- **Contract Sync Check:** Whenever a field changes in `client/src/types/trace.ts`, mirror the exact change in `ARCHITECTURE.md` and `server/src/tracers/python_tracer.py`.