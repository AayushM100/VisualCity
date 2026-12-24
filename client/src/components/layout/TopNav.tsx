import { Link, NavLink } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Two connected geometric node squares forming a clean V (DESIGN.md §2.4). */
function Logo() {
  return (
    <svg viewBox="0 0 28 24" className="h-6 w-7 text-ink" aria-hidden="true">
      <rect x="1" y="1" width="8" height="8" rx="2" fill="currentColor" />
      <rect x="1" y="15" width="8" height="8" rx="2" fill="currentColor" />
      <rect x="19" y="1" width="8" height="8" rx="2" fill="currentColor" />
      <rect x="19" y="15" width="8" height="8" rx="2" fill="currentColor" />
      <path d="M10 12 18 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const LINK_CLASS = 'text-[15px] font-medium text-ink-2 hover:text-ink transition-colors';

function navActive({ isActive }: { isActive: boolean }) {
  return cn(
    LINK_CLASS,
    isActive && 'text-cobalt-text underline decoration-cobalt decoration-2 underline-offset-[6px]',
  );
}

/** Minimal fixed 56px top HUD (DESIGN.md v2 §5). */
export function TopNav({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-14 border-b-[1.5px] border-line bg-paper">
      <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2" aria-label="Visualcity home">
          <Logo />
          <span className="text-[18px] font-bold tracking-tight">Visualcity</span>
        </Link>

        <nav className="flex items-center gap-6" aria-label="Primary">
          <NavLink to="/" end className={navActive}>
            Home
          </NavLink>
          <NavLink to="/studio" className={navActive}>
            Studio
          </NavLink>
          <NavLink to="/library" className={navActive}>
            Library
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden items-center gap-2 rounded-lg border-[1.5px] border-line bg-canvas px-3 py-1.5 text-[13px] font-medium text-ink-2 hover:border-ink hover:text-ink sm:flex"
            aria-label="Open search"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
            <span>Search problems, topics, or patterns</span>
            <kbd className="rounded border-[1.5px] border-line bg-paper px-1.5 font-mono text-[11px]">
              Ctrl K
            </kbd>
          </button>
          <Link to="/studio" className="btn btn-primary !py-1.5 !text-[13px]">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            New trace
          </Link>
        </div>
      </div>
    </header>
  );
}
