import type { SourceLanguage } from './trace';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type DryRunEngine = 'deterministic' | 'ai_beta';

/** Library list-row shape. Mirrors GET /api/dry-runs (metadata only, no traceBundle). */
export interface DryRunSummary {
  id: number;
  title: string;
  topicSlug: string;
  difficulty: Difficulty;
  language: SourceLanguage;
  engine: DryRunEngine;
  keyInsight: string | null;
  timeComplexity: string | null;
  spaceComplexity: string | null;
  lastRevisedAt: string | null;
  updatedAt: string;
}

export type LibrarySort = 'recent' | 'needs_revision';

export const LANGUAGE_LABEL: Record<SourceLanguage, string> = {
  cpp: 'C++',
  python: 'Py',
  javascript: 'JS',
};

/** A valid, meaningful timestamp or null (guards epoch/undefined bugs). */
const validTime = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t) || t <= 0) return null;
  return t;
};

/** A problem needs revision when untouched for 7 days (DESIGN.md §8). */
export const needsRevision = (run: DryRunSummary, now = Date.now()): boolean => {
  const revised = validTime(run.lastRevisedAt);
  if (revised === null) return true;
  return now - revised > 7 * 24 * 60 * 60 * 1000;
};

/** Human revision status; never renders epoch dates like "20811 days ago". */
export const revisionStatus = (
  iso: string | null | undefined,
  now = Date.now(),
): string => {
  const t = validTime(iso);
  if (t === null) return 'Not revised yet';
  const days = Math.max(0, Math.round((now - t) / (24 * 60 * 60 * 1000)));
  if (days === 0) return 'Revised today';
  if (days === 1) return 'Revised yesterday';
  return `Revised ${days} days ago`;
};
