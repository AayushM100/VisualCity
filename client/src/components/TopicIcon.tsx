// Minimal geometric topic icons — DESIGN.md §9 visual grammar table.
// 24px grid, 1.5px stroke, round caps, single color (currentColor).

import type { Topic } from '../data/topics';

interface IconProps {
  slug: Topic['slug'];
  className?: string;
}

export function TopicIcon({ slug, className }: IconProps) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  } as const;

  switch (slug) {
    case 'sorting': // Rising bars
      return (
        <svg {...common}>
          <path d="M4 20v-6M9 20v-10M14 20v-14M19 20V4" />
        </svg>
      );
    case 'arrays': // Three boxes
      return (
        <svg {...common}>
          <rect x="3" y="9" width="5" height="6" rx="1" />
          <rect x="9.5" y="9" width="5" height="6" rx="1" />
          <rect x="16" y="9" width="5" height="6" rx="1" />
        </svg>
      );
    case 'hashing': // Key and slot
      return (
        <svg {...common}>
          <circle cx="8" cy="12" r="3" />
          <path d="M11 12h10M18 12v3M15 12v3" />
        </svg>
      );
    case 'binary-search': // Split bar
      return (
        <svg {...common}>
          <path d="M4 12h16" />
          <path d="M12 7l-4 5 4 5" />
        </svg>
      );
    case 'strings': // Letter cells
      return (
        <svg {...common}>
          <rect x="3" y="9" width="5" height="6" rx="1" />
          <rect x="9.5" y="9" width="5" height="6" rx="1" />
          <rect x="16" y="9" width="5" height="6" rx="1" />
          <path d="M5.5 13v-2M12 13v-2M18.5 13v-2" />
        </svg>
      );
    case 'recursion': // Branching tree
      return (
        <svg {...common}>
          <path d="M12 21v-5M12 16l-5-4M12 16l5-4M7 12V8M17 12V8" />
          <circle cx="12" cy="21" r="1" />
          <circle cx="7" cy="8" r="1" />
          <circle cx="17" cy="8" r="1" />
        </svg>
      );
    case 'linked-list': // Two linked nodes
      return (
        <svg {...common}>
          <rect x="3" y="9" width="6" height="6" rx="1" />
          <rect x="15" y="9" width="6" height="6" rx="1" />
          <path d="M9 12h6" />
        </svg>
      );
    case 'bit-manipulation': // 0 and 1 cells
      return (
        <svg {...common}>
          <rect x="3" y="9" width="5" height="6" rx="1" />
          <rect x="10" y="9" width="5" height="6" rx="1" />
          <rect x="17" y="9" width="4" height="6" rx="1" />
          <path d="M5.5 13.5v-3M13.5 10.5v3M19 13v-3" />
        </svg>
      );
    case 'greedy': // Check on a path
      return (
        <svg {...common}>
          <path d="M4 17c4-8 8 4 16-8" />
          <path d="M14 15l3 3 5-6" />
        </svg>
      );
    case 'sliding-window-two-pointer': // Bracketed cells
      return (
        <svg {...common}>
          <rect x="3" y="9" width="4" height="6" rx="1" />
          <rect x="9" y="9" width="4" height="6" rx="1" />
          <rect x="15" y="9" width="4" height="6" rx="1" />
          <path d="M7.5 7v10M13.5 7v10" />
        </svg>
      );
    case 'stack-queues': // Stacked frames
      return (
        <svg {...common}>
          <rect x="5" y="15" width="14" height="4" rx="1" />
          <rect x="5" y="10" width="14" height="4" rx="1" />
          <rect x="5" y="5" width="14" height="4" rx="1" />
        </svg>
      );
  }
}
