import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileCode2, FolderOpen, Sparkles } from 'lucide-react';
import { TOPICS } from '../../data/topics';
import { FOCUS_PRESETS, MOCK_DRY_RUNS } from '../../data/fixtures';
import { LANGUAGE_LABEL } from '../../types/dryRun';

type PaletteResult =
  | { kind: 'run'; id: number; title: string; hint: string; to: string }
  | { kind: 'preset'; title: string; hint: string; to: string }
  | { kind: 'topic'; title: string; hint: string; to: string };

/** Crisp flat command palette over saved runs, presets, and all 11 topics. */
export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo<PaletteResult[]>(() => {
    const q = query.trim().toLowerCase();
    const runs: PaletteResult[] = MOCK_DRY_RUNS.map((r) => ({
      kind: 'run' as const,
      id: r.id,
      title: r.title,
      hint: `Saved run · ${LANGUAGE_LABEL[r.language]} · ${r.timeComplexity ?? ''}`,
      to: `/studio/${r.id}`,
    }));
    const presets: PaletteResult[] = FOCUS_PRESETS.map((p) => ({
      kind: 'preset' as const,
      title: p.label,
      hint: 'Preset · Stack / Queues',
      to: `/studio?preset=${p.slug}`,
    }));
    const topics: PaletteResult[] = TOPICS.map((t) => ({
      kind: 'topic' as const,
      title: t.name,
      hint: 'Topic',
      to: `/library?topic=${t.slug}`,
    }));
    const all = [...runs, ...presets, ...topics];
    if (!q) return all.slice(0, 10);
    return all.filter((r) => `${r.title} ${r.hint}`.toLowerCase().includes(q)).slice(0, 10);
  }, [query]);

  const go = (result: PaletteResult) => {
    onClose();
    navigate(result.to);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = results[cursor];
      if (picked) go(picked);
    }
  };

  const iconFor = (kind: PaletteResult['kind']) =>
    kind === 'run' ? (
      <FileCode2 className="h-4 w-4 shrink-0 text-ink-2" strokeWidth={1.5} />
    ) : kind === 'preset' ? (
      <Sparkles className="h-4 w-4 shrink-0 text-amber-text" strokeWidth={1.5} />
    ) : (
      <FolderOpen className="h-4 w-4 shrink-0 text-cobalt-text" strokeWidth={1.5} />
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/25 px-4 pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search Visualcity"
    >
      <div
        className="card w-full max-w-[560px] overflow-hidden !border-ink"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b-[1.5px] border-line px-4 py-3">
          <Search className="h-4 w-4 text-ink-2" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            placeholder="Search problems, topics, or patterns"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-ghost"
            aria-label="Search problems, topics, or patterns"
          />
          <kbd className="rounded border-[1.5px] border-line px-1.5 font-mono text-[11px] text-ink-2">
            Esc
          </kbd>
        </div>
        <ul className="max-h-[46vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-[13px] text-ink-2">
              No matches. Try a topic name or a saved problem title.
            </li>
          )}
          {results.map((r, i) => (
            <li key={`${r.kind}-${r.title}-${i}`}>
              <button
                type="button"
                onClick={() => go(r)}
                onMouseEnter={() => setCursor(i)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${
                  i === cursor ? 'bg-cobalt-fill' : ''
                }`}
              >
                {iconFor(r.kind)}
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{r.title}</span>
                <span className="hidden shrink-0 text-[13px] text-ink-2 sm:block">{r.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
