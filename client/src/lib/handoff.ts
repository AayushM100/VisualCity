// client/src/lib/handoff.ts
//
// Studio handoff: HomePage passes { code, language, input, title, topic }
// to /studio via React Router location.state, with a sessionStorage
// fallback so a reload inside Studio keeps the draft (DESIGN.md v2 §6.1).

import type { SourceLanguage } from '../types/trace';

export interface StudioHandoff {
  code: string;
  language: SourceLanguage;
  input?: Record<string, string>;
  title?: string;
  topic?: string;
}

const KEY = 'visualcity:studio-handoff';

export const sendToStudio = (handoff: StudioHandoff, navigate: (to: string, opts?: { state?: unknown }) => void) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(handoff));
  } catch {
    // Storage can throw in private windows; router state still carries it.
  }
  navigate('/studio', { state: handoff });
};

export const readStudioHandoff = (state: unknown): StudioHandoff | null => {
  const fromState = (state && typeof state === 'object' && 'code' in state && 'language' in state
    ? (state as StudioHandoff)
    : null);
  if (fromState?.code) return fromState;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioHandoff;
    return parsed?.code ? parsed : null;
  } catch {
    return null;
  }
};
