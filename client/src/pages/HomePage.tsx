import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { CURRENT_FOCUS_TOPIC } from '../data/topics';
import { FOCUS_PRESETS, MOCK_DRY_RUNS, TOPICS_WITH_STATS } from '../data/fixtures';
import { LANGUAGE_LABEL, needsRevision, revisionStatus } from '../types/dryRun';
import type { SourceLanguage } from '../types/trace';
import { TopicIcon } from '../components/TopicIcon';
import { sendToStudio } from '../lib/handoff';
import { cn } from '../lib/utils';

const LANG_ORDER: SourceLanguage[] = ['cpp', 'python', 'javascript'];

/** Progress dots: 5 slots, filled by saved count relative to the busiest zone. */
function ProgressDots({ saved, max }: { saved: number; max: number }) {
  const filled = max === 0 ? 0 : Math.max(saved > 0 ? 1 : 0, Math.round((saved / max) * 5));
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            i < filled ? 'bg-emerald' : 'bg-line',
          )}
        />
      ))}
    </div>
  );
}

/** Home hub: Quick launch console, active stage, topic worlds, revision strip. */
export function HomePage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<SourceLanguage>('python');
  const [snippet, setSnippet] = useState('');

  const maxSaved = Math.max(...TOPICS_WITH_STATS.map((t) => t.savedCount));
  const revisionRuns = MOCK_DRY_RUNS.filter((r) => needsRevision(r)).slice(0, 4);
  const recentRuns = [...MOCK_DRY_RUNS]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);
  const strip = revisionRuns.length > 0 ? revisionRuns : recentRuns;

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-16">
      {/* Zone 1 — Quick Launch Console */}
      <section aria-labelledby="quick-launch-heading" className="flex flex-col items-center gap-6 pt-4 text-center">
        <h1 id="quick-launch-heading" className="max-w-[720px] text-[36px] font-bold leading-[44px]">
          Turn any DSA solution into a visual game board.
        </h1>
        <div className="card w-full max-w-[720px] p-4 text-left">
          <textarea
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            rows={4}
            spellCheck={false}
            placeholder="Paste a C++, Python, or JS solution to visualize..."
            className="w-full resize-none rounded-lg border-[1.5px] border-line bg-canvas p-3 font-mono text-[14px] leading-[22px] outline-none placeholder:text-ghost focus-visible:border-cobalt"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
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
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                sendToStudio(
                  {
                    code: snippet,
                    language,
                    title: snippet ? 'Pasted solution' : undefined,
                  },
                  navigate,
                )
              }
              disabled={!snippet.trim()}
            >
              Visualize
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </section>

      {/* Zone 2 — Active Stage Banner */}
      <section aria-labelledby="stage-heading">
        <div className="card flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="pill border-cobalt text-cobalt-text">Playing now</span>
            <h2 id="stage-heading" className="text-[18px] font-semibold leading-[26px]">
              {CURRENT_FOCUS_TOPIC.name}
            </h2>
            <Link
              to={`/library?topic=${CURRENT_FOCUS_TOPIC.slug}`}
              className="text-[13px] font-medium text-cobalt-text hover:underline"
            >
              View saved runs
            </Link>
          </div>
          <div className="flex flex-wrap gap-3">
            {FOCUS_PRESETS.map((preset) => (
              <button
                key={preset.slug}
                type="button"
                className="btn !py-2 !text-[13px]"
                onClick={() =>
                  sendToStudio(
                    {
                      code: preset.code,
                      language: preset.language,
                      input: preset.input,
                      title: preset.title,
                      topic: preset.topicSlug,
                    },
                    navigate,
                  )
                }
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Zone 3 — Topic Worlds grid (minimal vector-art tile cards) */}
      <section aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="text-[18px] font-semibold leading-[26px]">
          Topic worlds
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOPICS_WITH_STATS.map((topic) => (
            <Link
              key={topic.slug}
              to={`/library?topic=${topic.slug}`}
              className="card tile flex flex-col gap-3 p-4"
            >
              <TopicIcon slug={topic.slug} className="h-6 w-6 text-ink" />
              <p className="text-[15px] font-medium leading-[20px]">{topic.name}</p>
              <div className="mt-auto flex items-center justify-between gap-2">
                <span className="pill tabular-nums">{topic.savedCount} saved</span>
                <ProgressDots saved={topic.savedCount} max={maxSaved} />
              </div>
              <p className="text-[13px] leading-[18px] text-ink-2">
                {topic.savedCount === 0 ? 'Unplayed' : topic.lastRevisedAt
                  ? revisionStatus(topic.lastRevisedAt)
                  : 'Fresh'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Zone 4 — Needs revision horizontal strip (clean 4-column responsive grid) */}
      <section aria-labelledby="revision-heading" className="pb-6">
        <h2 id="revision-heading" className="text-[18px] font-semibold leading-[26px]">
          Needs revision
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {strip.map((run) => (
            <div key={run.id} className="card flex w-72 shrink-0 snap-start flex-col gap-3 p-4">
              <p className="text-[15px] font-semibold leading-[20px]">{run.title}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill">{TOPICS_WITH_STATS.find((t) => t.slug === run.topicSlug)?.name ?? run.topicSlug}</span>
                <span className="pill">{LANGUAGE_LABEL[run.language]}</span>
              </div>
              <p className="tabular-nums font-mono text-[13px] leading-[18px] text-ink-2">
                {run.timeComplexity} time · {run.spaceComplexity} space
              </p>
              <div className="mt-auto flex items-center justify-between gap-2">
                <span className="text-[13px] text-ink-2">{revisionStatus(run.lastRevisedAt)}</span>
                <Link to={`/studio/${run.id}`} className="btn !py-1.5 !text-[13px]">
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Replay
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
