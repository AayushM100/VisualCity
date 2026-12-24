import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { TopNav } from './TopNav';
import { CommandPalette } from './CommandPalette';

/**
 * Minimal top-HUD shell (DESIGN.md v2 §5): fixed 56px top bar only.
 * No permanent sidebar — the topic list lives once, as zone cards on
 * Home and filter chips in the Library. The command palette is mounted
 * globally so Ctrl+K / ⌘K works from any route.
 */
export function AppShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { pathname } = useLocation();

  // Global Ctrl+K / ⌘K binding (DESIGN.md §9): ignored while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName ?? '';
        const typing =
          tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable === true;
        if (typing) return; // let editor Ctrl+K behavior win
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Studio hides page padding and owns the full viewport height.
  const isStudio = pathname.startsWith('/studio');

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav onOpenSearch={() => setPaletteOpen(true)} />
      {isStudio ? (
        <main className="flex flex-1 flex-col pt-14">
          <Outlet />
        </main>
      ) : (
        <main className="flex-1 px-4 py-10 sm:px-6 pt-14">
          <Outlet />
        </main>
      )}
      {paletteOpen && (
        <CommandPalette onClose={() => setPaletteOpen(false)} />
      )}
    </div>
  );
}
