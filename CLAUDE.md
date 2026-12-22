# CLAUDE.md — Visualcity Project Memory & Guardrails

## Project Summary
Visualcity turns user-pasted **C++**, **Python**, or **JavaScript** DSA code into saved, interactive **Vector Art** dry runs, algorithms, pseudocodes, flowcharts, and revision cards backed by **MySQL**.

## Authoritative Docs (Read Before Coding)
- Product scope & 11 topics: `PRD.md`
- System architecture & Trace JSON contract: `ARCHITECTURE.md`
- MySQL tables & indexes: `SCHEMA.md`
- REST endpoints & payloads: `API_CONTRACT.md`
- Colors, fonts, dot-grid aesthetic, motion rules: `DESIGN.md`
- Coding & agent rules: `AGENTS.md`

## Hard Technical Constraints
1. **Database:** Always use **MySQL** (`mysql2/promise`). Never switch to PostgreSQL or SQLite.
2. **Design:** Follow `DESIGN.md` strictly—warm off-white dot-grid paper (`#FAF8F5`), crisp hairline borders (`#D6D3D1`), flat Vector Art. No neon gradients, no glossy glassmorphism, no heavy shadows.
3. **Trace Contract:** All visualizers consume `TraceBundle` / `TraceFrame` from `client/src/types/trace.ts`. Every frame must be self-contained for backward scrubbing.
4. **Animation Keys:** Never key array/stack/queue items by raw numeric value (duplicates break swaps). Always key by `itemId`.
5. **List Performance:** Never select `trace_bundle` on `GET /api/dry-runs` list endpoints.
6. **Hooks Safety:** Comply with `eslint-plugin-react-hooks`—avoid updating state synchronously inside `useEffect` in a way that triggers `Maximum update depth exceeded`.
7. **Tracer Safety:** Every backend code execution MUST enforce `MAX_STEPS = 250` and `3000ms` timeout.

## Common Commands (Update if scripts differ)
- Client dev: `npm run dev --prefix client`
- Server dev: `npm run dev --prefix server`
- Typecheck: `npx tsc --noEmit` (inside `client` and `server`)
- Lint: `npm run lint --prefix client`