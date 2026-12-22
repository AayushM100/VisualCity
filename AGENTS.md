# AGENTS.md — Engineering Rules for AI Coding Agents

## Working Style
- Read the exact spec files cited in the task prompt before editing code.
- Work incrementally on the requested phase only. Do not silently refactor unrelated files or add unrequested libraries.
- Prefer small, strictly typed React components and explicit Express route handlers with `zod` input validation.
- Verify every phase with TypeScript check (`tsc --noEmit`), ESLint (`npm run lint`), and a clean production build before marking complete.

## Error Prevention Checklist
- **No infinite render loops:** Stabilize callbacks (`useCallback`) and derived arrays/objects (`useMemo`) before placing them in `useEffect` dependencies. Keep playback intervals inside a clean `useEffect` reading/updating via functional state updater `setStep(prev => ...)`.
- **No missing MySQL error handling:** Wrap DB queries in `try/catch`, release connections properly (use pool queries directly), and return clean JSON HTTP status codes (`400`, `404`, `422`, `500`).
- **No fake placeholders in finished UI:** Wire real sample fixtures (like `validParentheses.json` and `twoSum.json`) during frontend-only phases so every view looks realistic and testable immediately.
- **Keep Windows compatibility in mind:** Use Node `path.join` for script paths and detect `python` vs `python3` cleanly via env var `PYTHON_BIN` (default `python`).