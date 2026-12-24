import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { TOPICS, topicBySlug } from '../data/topics';
import { MOCK_DRY_RUNS } from '../data/fixtures';
import {
  LANGUAGE_LABEL,
  type DryRunSummary,
  type LibrarySort,
  needsRevision,
  revisionStatus,
} from '../types/dryRun';

const LANGUAGES = ['cpp', 'python', 'javascript'] as const;
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
const SORTS: { value: LibrarySort; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'needs_revision', label: 'Needs revision' },
];

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className="chip">
      {children}
    </button>
  );
}

/** Saved runs vault: filters, crisp rows, replay handoff into Studio. */
export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');

  const topicFilter = params.get('topic') ?? 'all';
  const languageFilter = params.get('language') ?? 'all';
  const difficultyFilter = params.get('difficulty') ?? 'all';
  const sort = (params.get('sort') as LibrarySort | null) ?? 'recent';

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = MOCK_DRY_RUNS.filter((r) => {
      if (topicFilter !== 'all' && r.topicSlug !== topicFilter) return false;
      if (languageFilter !== 'all' && r.language !== languageFilter) return false;
      if (difficultyFilter !== 'all' && r.difficulty !== difficultyFilter) return false;
      if (q && !`${r.title} ${r.keyInsight ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const byUpdated = (a: DryRunSummary, b: DryRunSummary) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    if (sort === 'needs_revision') {
      return [...filtered].sort((a, b) => {
        const na = needsRevision(a);
        const nb = needsRevision(b);
        if (na !== nb) return na ? -1 : 1;
        const aT = a.lastRevisedAt ? new Date(a.lastRevisedAt).getTime() : Infinity;
        const bT = b.lastRevisedAt ? new Date(b.lastRevisedAt).getTime() : Infinity;
        return aT - bT; // oldest revision first
      });
    }
    return [...filtered].sort(byUpdated);
  }, [search, topicFilter, languageFilter, difficultyFilter, sort]);

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-8">
      <div>
        <h1 className="text-[24px] font-bold leading-[32px]">Saved runs vault</h1>
        <p className="text-[15px] text-ink-2">
          {rows.length} saved {rows.length === 1 ? 'run' : 'runs'}
        </p>
      </div>

      {/* Filter bar */}
      <section aria-label="Filters" className="flex flex-col gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or key insight"
          className="w-full max-w-md rounded-lg border-[1.5px] border-line bg-paper px-3 py-2 text-[15px] outline-none placeholder:text-ghost focus-visible:border-cobalt"
        />
        <div className="flex flex-wrap gap-2">
          <Chip pressed={topicFilter === 'all'} onClick={() => setFilter('topic', 'all')}>
            All topics
          </Chip>
          {TOPICS.map((t) => (
            <Chip
              key={t.slug}
              pressed={topicFilter === t.slug}
              onClick={() => setFilter('topic', t.slug)}
            >
              {t.name}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip pressed={languageFilter === 'all'} onClick={() => setFilter('language', 'all')}>
            All languages
          </Chip>
          {LANGUAGES.map((lang) => (
            <Chip
              key={lang}
              pressed={languageFilter === lang}
              onClick={() => setFilter('language', lang)}
            >
              {LANGUAGE_LABEL[lang]}
            </Chip>
          ))}
          <span className="mx-1 w-px self-stretch bg-line" aria-hidden="true" />
          <Chip pressed={difficultyFilter === 'all'} onClick={() => setFilter('difficulty', 'all')}>
            Any difficulty
          </Chip>
          {DIFFICULTIES.map((d) => (
            <Chip
              key={d}
              pressed={difficultyFilter === d}
              onClick={() => setFilter('difficulty', d)}
            >
              {d}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <Chip key={s.value} pressed={sort === s.value} onClick={() => setFilter('sort', s.value)}>
              Sort: {s.label}
            </Chip>
          ))}
        </div>
      </section>

      {/* Rows */}
      {rows.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-[15px] text-ink-2">Save a dry run to revise it here.</p>
          <Link to="/studio" className="btn btn-primary">
            New trace
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((run) => (
            <li key={run.id}>
              <Link
                to={`/studio/${run.id}`}
                className="card flex items-center gap-4 p-4 transition-colors hover:border-ink"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15px] font-semibold leading-[24px]">{run.title}</p>
                    <span className="pill">{topicBySlug(run.topicSlug)?.name ?? run.topicSlug}</span>
                    <span className="pill">{LANGUAGE_LABEL[run.language]}</span>
                    <span className="pill">{run.difficulty}</span>
                    {run.engine === 'ai_beta' && (
                      <span className="pill border-amber text-amber-text">AI trace (Beta)</span>
                    )}
                    {needsRevision(run) && (
                      <span className="pill border-amber text-amber-text">Needs revision</span>
                    )}
                  </div>
                  {run.keyInsight && (
                    <p className="mt-1 truncate text-[13px] leading-[18px] text-ink-2">
                      {run.keyInsight}
                    </p>
                  )}
                  <p className="tabular-nums mt-1 font-mono text-[13px] leading-[18px] text-ghost">
                    {run.timeComplexity} time · {run.spaceComplexity} space ·{' '}
                    {revisionStatus(run.lastRevisedAt)}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-ghost" strokeWidth={1.5} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
