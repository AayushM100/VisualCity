import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { FOCUS_PRESETS, MOCK_DRY_RUNS } from '../data/fixtures';
import { VALID_PARENTHESES_BUNDLE } from '../data/traceFixtures';
import { TOPICS } from '../data/topics';
import { LANGUAGE_LABEL } from '../types/dryRun';
import type { SourceLanguage, TraceBundle } from '../types/trace';
import { usePlayback, type PlaySpeed } from '../hooks/usePlayback';
import { readStudioHandoff } from '../lib/handoff';
import { cn } from '../lib/utils';

const LANG_ORDER: SourceLanguage[] = ['cpp', 'python', 'javascript'];
const TABS = ['Dry run', 'Algorithm', 'Pseudocode', 'Flowchart', 'Revision card'] as const;
const SPEEDS: PlaySpeed[] = [0.5, 1, 1.5, 2];

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName ?? '';
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
}

/** Studio game board: code deck, five tabs, and the 60px controller bar. */
export function StudioPage() {
  const location = useLocation();
  const [params] = useSearchParams();
  const { id } = useParams<{ id: string }>();

  // ---- Draft state (prefilled from Home handoff or preset/replay links)
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<SourceLanguage>('python');
  const [customInput, setCustomInput] = useState('');
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('stack-queues');
  const [inputOpen, setInputOpen] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    // Replay mode: /studio/:id loads the matching saved run.
    if (id) {
      const run = MOCK_DRY_RUNS.find((r) => String(r.id) === id);
      if (run) {
        setTitle(run.title);
        setLanguage(run.language);
        setTopic(run.topicSlug);
        setCustomInput('s = "({[]})"');
        setCode(VALID_PARENTHESES_BUNDLE.code);
      }
      return;
    }

    // Preset launch: /studio?preset=<slug>
    const presetSlug = params.get('preset');
    if (presetSlug) {
      const preset = FOCUS_PRESETS.find((p) => p.slug === presetSlug);
      if (preset) {
        setCode(preset.code);
        setLanguage(preset.language);
        setCustomInput(Object.entries(preset.input).map(([k, v]) => `${k} = ${v}`).join('\n'));
        setTitle(preset.title);
        setTopic(preset.topicSlug);
        setInputOpen(true);
      }
      return;
    }

    // Quick-paste handoff: router state with sessionStorage fallback.
    const handoff = readStudioHandoff(location.state);
    if (handoff) {
      setCode(handoff.code);
      setLanguage(handoff.language);
      if (handoff.input) {
        setCustomInput(Object.entries(handoff.input).map(([k, v]) => `${k} = ${v}`).join('\n'));
        setInputOpen(true);
      }
      setTitle(handoff.title ?? '');
      setTopic(handoff.topic ?? 'stack-queues');
    }
  }, [id, params, location.state]);

  // ---- Generation + playback
  const [bundle, setBundle] = useState<TraceBundle | null>(null);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Dry run');
  const playback = usePlayback(bundle?.meta.frameCount ?? 1);

  const generate = () => {
    // Phase-5 wires real POST /api/trace; until then the canonical
    // Valid Parentheses fixture drives the board (AGENTS.md fixtures rule).
    setBundle(code.trim() ? VALID_PARENTHESES_BUNDLE : null);
    setSaved(false);
    setTab('Dry run');
  };

  // Keyboard shortcuts (DESIGN.md §9), disabled while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (e.key === ' ') {
        e.preventDefault();
        playback.togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        playback.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        playback.prev();
      } else if (e.key.toLowerCase() === 'b') {
        playback.toggleBookmark();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playback]);

  const frame = bundle?.frames[Math.min(playback.stepIndex, bundle.frames.length - 1)] ?? null;

  // Ghost history per structure, derived by diffing consecutive frames:
  // items present one frame ago but gone now (pop/dequeue) render as
  // struck-through ghost values near the structure (DESIGN.md §3).
  const ghosts = useMemo<Record<string, string[]>>(() => {
    if (!bundle || !frame) return {};
    const prevFrame = playback.stepIndex > 0 ? bundle.frames[playback.stepIndex - 1] : null;
    if (!prevFrame) return {};
    const out: Record<string, string[]> = {};
    frame.structures.forEach((structure) => {
      if (
        structure.type !== 'stack' &&
        structure.type !== 'queue' &&
        structure.type !== 'array' &&
        structure.type !== 'string'
      ) {
        return;
      }
      const prevStructure = prevFrame.structures.find((s) => s.id === structure.id);
      if (!prevStructure || (prevStructure.type !== 'stack' && prevStructure.type !== 'queue' && prevStructure.type !== 'array' && prevStructure.type !== 'string')) {
        return;
      }
      const currentIds = new Set(structure.items.map((i) => i.itemId));
      const removed = prevStructure.items
        .filter((p) => !currentIds.has(p.itemId))
        .slice(-2)
        .map((p) => String(p.value));
      if (removed.length > 0) out[structure.id] = removed;
    });
    return out;
  }, [bundle, frame, playback.stepIndex]);

  const watchEntries = Object.entries(frame?.watch ?? {}).slice(0, 6);

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left pane — Code deck (38%) */}
        <section
          aria-label="Code deck"
          className="flex w-full flex-col gap-4 border-b-[1.5px] border-line bg-paper p-5 lg:w-[38%] lg:border-b-0 lg:border-r"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Problem title"
            className="w-full rounded-lg border-[1.5px] border-line bg-canvas px-3 py-2 text-[15px] font-semibold outline-none placeholder:text-ghost focus-visible:border-cobalt"
          />
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex rounded-lg border-[1.5px] border-line bg-canvas p-0.5"
              role="group"
              aria-label="Language"
            >
              {LANG_ORDER.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={language === lang}
                  onClick={() => setLanguage(lang)}
                  className={cn(
                    'rounded-md px-3 py-1 text-[13px] font-medium text-ink-2 transition-colors',
                    language === lang && 'border-[1.5px] border-ink bg-paper text-ink',
                  )}
                >
                  {LANGUAGE_LABEL[lang]}
                </button>
              ))}
            </div>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Topic"
              className="rounded-lg border-[1.5px] border-line bg-canvas px-2 py-1.5 text-[13px] font-medium text-ink-2 outline-none focus-visible:border-cobalt"
            >
              {TOPICS.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              placeholder="Paste a solution and an input, then generate visuals."
              className="h-full min-h-[240px] w-full resize-none rounded-lg border-[1.5px] border-line bg-canvas p-3 font-mono text-[14px] leading-[22px] outline-none placeholder:text-ghost focus-visible:border-cobalt"
            />
            {bundle && code !== bundle.code && (
              <p className="absolute bottom-2 right-2 rounded-md border-[1.5px] border-amber bg-amber-fill px-2 py-0.5 text-[12px] font-medium text-amber-text">
                Visuals are out of date. Generate again.
              </p>
            )}
          </div>

          {/* Custom input drawer */}
          <div className="rounded-lg border-[1.5px] border-line bg-canvas">
            <button
              type="button"
              onClick={() => setInputOpen((o) => !o)}
              className="flex w-full items-center justify-between px-3 py-2 text-[13px] font-medium text-ink-2"
              aria-expanded={inputOpen}
            >
              Custom input
              {inputOpen ? (
                <ChevronUp className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
            {inputOpen && (
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                rows={2}
                spellCheck={false}
                placeholder={'s = "({[]})"'}
                className="m-2 w-[calc(100%-1rem)] resize-none rounded-md border-[1.5px] border-line bg-paper p-2 font-mono text-[13px] outline-none placeholder:text-ghost focus-visible:border-cobalt"
              />
            )}
          </div>

          <div className="flex items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={generate}>
              <Sparkles className="h-4 w-4" strokeWidth={1.5} />
              Generate visuals
            </button>
            {bundle && (
              <button type="button" className="btn" onClick={() => setSaved(true)}>
                {saved ? 'Saved' : 'Save'}
              </button>
            )}
          </div>
        </section>

        {/* Right pane — Output tabs (62%) */}
        <section aria-label="Outputs" className="flex min-w-0 flex-1 flex-col bg-canvas">
          <div className="flex items-center gap-1 border-b-[1.5px] border-line px-4" role="tablist">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  'border-b-2 border-transparent px-3 py-3 text-[14px] font-medium text-ink-2 transition-colors',
                  tab === t && 'border-cobalt text-ink',
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {!bundle && (
              <div className="card mx-auto mt-16 max-w-md p-8 text-center text-[15px] text-ink-2">
                Paste a solution and an input, then generate visuals.
              </div>
            )}

            {bundle && frame && tab === 'Dry run' && (
              <div className="flex flex-col gap-4">
                {/* Watch strip */}
                <div className="flex flex-wrap items-center gap-2" aria-label="Watch variables">
                  {watchEntries.map(([key, value]) => (
                    <span key={key} className="pill tabular-nums font-mono">
                      {key}: {String(value)}
                    </span>
                  ))}
                </div>

                {/* Dot-grid board */}
                <div
                  className="card min-h-[320px] p-6"
                  style={{
                    backgroundImage: 'radial-gradient(var(--color-grid) 1.5px, transparent 1.5px)',
                    backgroundSize: '24px 24px',
                  }}
                >
                  <div className="flex flex-wrap items-start gap-10">
                    {frame.structures.map((structure) => {
                      if (structure.type === 'stack') {
                        return (
                          <div key={structure.id} className="flex flex-col items-center gap-2">
                            <span className="text-[13px] font-medium text-ink-2">{structure.label}</span>
                            <div className="flex flex-col-reverse gap-1.5">
                              {structure.items.map((item, i) => (
                                <div
                                  key={item.itemId}
                                  className={cn(
                                    'flex h-10 w-16 items-center justify-center rounded-md border-[1.5px] bg-paper font-mono text-[18px] font-semibold',
                                    i === structure.items.length - 1 ? 'border-ink' : 'border-line',
                                  )}
                                >
                                  {String(item.value)}
                                </div>
                              ))}
                              {structure.items.length > 0 && (
                                <span className="tabular-nums text-center font-mono text-[12px] text-ink-2">
                                  TOP
                                </span>
                              )}
                            </div>
                            {(ghosts[structure.id] ?? []).length > 0 && (
                              <span
                                className="ghost-value font-mono"
                                title="Moved off the stack in this step"
                              >
                                {(ghosts[structure.id] ?? []).join(' ')}
                              </span>
                            )}
                          </div>
                        );
                      }
                      if (structure.type === 'string' || structure.type === 'array') {
                        return (
                          <div key={structure.id} className="flex flex-col gap-2">
                            <span className="text-[13px] font-medium text-ink-2">{structure.label}</span>
                            <div className="flex gap-1.5">
                              {structure.items.map((item, i) => {
                                const active = Number(frame.watch.i) === i;
                                return (
                                  <div key={item.itemId} className="flex flex-col items-center gap-1">
                                    <div
                                      className={cn(
                                        'flex h-10 w-10 items-center justify-center rounded-md border-[1.5px] bg-paper font-mono text-[18px] font-semibold',
                                        active ? 'border-cobalt' : 'border-line',
                                      )}
                                    >
                                      {String(item.value)}
                                    </div>
                                    <span className="tabular-nums font-mono text-[12px] text-ink-2">
                                      {i}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>

                {/* Why card */}
                <p className="card p-3 text-[15px]">
                  <span className="font-semibold">Why: </span>
                  {frame.why}
                </p>
              </div>
            )}

            {bundle && tab === 'Algorithm' && (
              <div className="flex max-w-[640px] flex-col gap-4">
                <div>
                  <h3 className="text-[16px] font-semibold">Goal</h3>
                  <p className="text-[15px]">{bundle.algorithm.goal}</p>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold">Intuition</h3>
                  <p className="text-[15px]">{bundle.algorithm.intuition}</p>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold">Step by step</h3>
                  <ol className="mt-2 flex list-decimal flex-col gap-1 pl-6 text-[15px]">
                    {bundle.algorithm.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold">Edge cases to remember</h3>
                  <ul className="mt-2 flex list-disc flex-col gap-1 pl-6 text-[15px]">
                    {bundle.algorithm.edgeCases.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {bundle && tab === 'Pseudocode' && (
              <ol className="flex max-w-[560px] flex-col gap-1 font-mono text-[14px] leading-[22px]">
                {bundle.pseudocode.map((line) => (
                  <li
                    key={line.text}
                    onClick={() => undefined}
                    className="cursor-pointer rounded px-2 py-0.5 hover:bg-cobalt-fill"
                  >
                    {line.text}
                  </li>
                ))}
              </ol>
            )}

            {bundle && tab === 'Flowchart' && (
              <div className="card min-h-[360px] p-6">
                <svg
                  viewBox="0 0 640 420"
                  className="h-full w-full"
                  role="img"
                  aria-label="Flowchart"
                >
                  {(() => {
                    const pos: Record<string, { x: number; y: number }> = {
                      start: { x: 320, y: 30 },
                      classify: { x: 320, y: 110 },
                      push: { x: 140, y: 210 },
                      match: { x: 500, y: 210 },
                      pop: { x: 500, y: 300 },
                      fail: { x: 640 - 80, y: 300 },
                      end: { x: 320, y: 300 },
                      done: { x: 320, y: 390 },
                    };
                    const shape = (kind: string, x: number, y: number, label: string) => {
                      if (kind === 'start' || kind === 'end') {
                        return (
                          <g key={label}>
                            <rect x={x - 60} y={y - 18} width={120} height={36} rx={18} className="fill-paper stroke-ink" strokeWidth={1.5} />
                            <text x={x} y={y + 5} textAnchor="middle" className="fill-ink" fontSize={13}>
                              {label}
                            </text>
                          </g>
                        );
                      }
                      if (kind === 'decision') {
                        return (
                          <g key={label}>
                            <polygon
                              points={`${x},${y - 26} ${x + 90},${y} ${x},${y + 26} ${x - 90},${y}`}
                              className="fill-paper stroke-ink"
                              strokeWidth={1.5}
                            />
                            <text x={x} y={y + 5} textAnchor="middle" className="fill-ink" fontSize={12}>
                              {label}
                            </text>
                          </g>
                        );
                      }
                      return (
                        <g key={label}>
                          <rect x={x - 70} y={y - 20} width={140} height={40} rx={6} className="fill-paper stroke-ink" strokeWidth={1.5} />
                          <text x={x} y={y + 5} textAnchor="middle" className="fill-ink" fontSize={13}>
                            {label}
                          </text>
                        </g>
                      );
                    };
                    return (
                      <>
                        {bundle.flowchart.edges.map((edge) => {
                          const a = pos[edge.from];
                          const b = pos[edge.to];
                          if (!a || !b) return null;
                          return (
                            <g key={`${edge.from}-${edge.to}`}>
                              <path
                                d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                                className="stroke-ink"
                                strokeWidth={1.5}
                                fill="none"
                              />
                              {edge.label && (
                                <text
                                  x={(a.x + b.x) / 2 + 8}
                                  y={(a.y + b.y) / 2 - 4}
                                  className="fill-ink-2"
                                  fontSize={11}
                                >
                                  {edge.label}
                                </text>
                              )}
                            </g>
                          );
                        })}
                        {bundle.flowchart.nodes.map((n) => shape(n.kind, pos[n.id]?.x ?? 0, pos[n.id]?.y ?? 0, n.label))}
                      </>
                    );
                  })()}
                </svg>
              </div>
            )}

            {bundle && tab === 'Revision card' && (
              <div className="flex max-w-[640px] flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className="pill tabular-nums border-emerald font-mono text-emerald-text">
                    Time O(n)
                  </span>
                  <span className="pill tabular-nums border-emerald font-mono text-emerald-text">
                    Space O(n)
                  </span>
                  <span className="pill">Estimate — editable</span>
                </div>
                <label className="flex flex-col gap-1 text-[13px] font-medium text-ink-2">
                  Key pattern
                  <textarea
                    rows={2}
                    placeholder="Write the trick in two lines."
                    className="rounded-lg border-[1.5px] border-line bg-paper p-2 text-[15px] text-ink outline-none focus-visible:border-cobalt"
                  />
                </label>
                <fieldset className="flex flex-col gap-2">
                  <legend className="text-[13px] font-medium text-ink-2">Common mistakes</legend>
                  {[
                    'Forgetting the empty-stack check before popping.',
                    'Returning true while brackets remain on the stack.',
                  ].map((m) => (
                    <label key={m} className="flex items-center gap-2 text-[15px]">
                      <input type="checkbox" className="h-4 w-4 accent-[#6C5CE7]" />
                      {m}
                    </label>
                  ))}
                </fieldset>
                {playback.bookmarks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {playback.bookmarks.map((b) => (
                      <button
                        key={b}
                        type="button"
                        className="btn !py-1 !text-[12px]"
                        onClick={() => playback.scrub(b)}
                      >
                        Step {b}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Controller bar — 60px, Dry run tab only */}
          {bundle && tab === 'Dry run' && (
            <footer className="flex h-[60px] shrink-0 items-center justify-between gap-4 border-t-[1.5px] border-line bg-paper px-4">
              <div className="flex items-center gap-3">
                <span className="tabular-nums font-mono text-[13px] font-medium text-ink-2">
                  Step {playback.stepIndex} / {bundle.meta.frameCount - 1}
                </span>
                <button
                  type="button"
                  onClick={playback.toggleBookmark}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-medium text-ink-2 hover:text-ink"
                  aria-pressed={playback.bookmarks.includes(playback.stepIndex)}
                >
                  {playback.bookmarks.includes(playback.stepIndex) ? (
                    <BookmarkCheck className="h-4 w-4 text-emerald" strokeWidth={1.5} />
                  ) : (
                    <Bookmark className="h-4 w-4" strokeWidth={1.5} />
                  )}
                  Bookmark
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button type="button" className="btn-key" onClick={playback.prev} aria-label="Previous step">
                  <SkipBack className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <button type="button" className="btn-key" onClick={playback.togglePlay} aria-label="Play or pause">
                  {playback.playing ? (
                    <Pause className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Play className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
                <button type="button" className="btn-key" onClick={playback.next} aria-label="Next step">
                  <SkipForward className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <input
                  type="range"
                  min={0}
                  max={bundle.meta.frameCount - 1}
                  value={playback.stepIndex}
                  onChange={(e) => playback.scrub(Number(e.target.value))}
                  className="w-40 accent-[#6C5CE7]"
                  aria-label="Scrub steps"
                />
              </div>

              <div className="flex items-center gap-2">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={playback.speed === s}
                    onClick={() => playback.setSpeed(s)}
                    className={cn(
                      'tabular-nums rounded-md border-[1.5px] border-line px-2 py-0.5 font-mono text-[12px] text-ink-2',
                      playback.speed === s && 'border-ink bg-cobalt-fill text-cobalt-text',
                    )}
                  >
                    {s}x
                  </button>
                ))}
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg border-[1.5px] border-line px-2 py-1 text-[13px] font-medium text-ink-2 hover:border-ink hover:text-ink"
                  onClick={playback.reset}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Reset
                </button>
              </div>
            </footer>
          )}
        </section>
      </div>
    </div>
  );
}
