// client/src/data/fixtures.ts
//
// Local mock fixtures for the frontend-only phase (AGENTS.md: no fake
// placeholders — wire real sample data so every view is testable now).
// Shapes match client/src/types exactly; replaced by API calls in Phase 4/5.

import type { DryRunSummary } from '../types/dryRun';
import type { SourceLanguage } from '../types/trace';
import type { Topic } from './topics';
import { TOPICS } from './topics';

export interface TopicStat {
  slug: string;
  savedCount: number;
  lastRevisedAt: string | null;
}

export interface Preset {
  slug: string;
  label: string;
  title: string;
  topicSlug: string;
  language: SourceLanguage;
  difficulty: DryRunSummary['difficulty'];
  code: string;
  input: Record<string, string>;
}

/** Topic-level saved counts + last-revised stamps for the Home zone grid. */
export const TOPIC_STATS: readonly TopicStat[] = [
  { slug: 'sorting', savedCount: 3, lastRevisedAt: '2026-12-21T09:12:00.000Z' },
  { slug: 'arrays', savedCount: 4, lastRevisedAt: '2026-12-22T15:40:00.000Z' },
  { slug: 'hashing', savedCount: 2, lastRevisedAt: '2026-12-15T11:05:00.000Z' },
  { slug: 'binary-search', savedCount: 1, lastRevisedAt: null },
  { slug: 'strings', savedCount: 5, lastRevisedAt: '2026-12-22T18:22:00.000Z' },
  { slug: 'recursion', savedCount: 3, lastRevisedAt: '2026-12-14T10:00:00.000Z' },
  { slug: 'linked-list', savedCount: 2, lastRevisedAt: '2026-12-10T09:30:00.000Z' },
  { slug: 'bit-manipulation', savedCount: 0, lastRevisedAt: null },
  { slug: 'greedy', savedCount: 2, lastRevisedAt: '2026-12-12T14:10:00.000Z' },
  { slug: 'sliding-window-two-pointer', savedCount: 6, lastRevisedAt: '2026-12-23T08:45:00.000Z' },
  { slug: 'stack-queues', savedCount: 12, lastRevisedAt: '2026-12-23T10:00:00.000Z' },
];

const PRESET_COMMON = {
  topicSlug: 'stack-queues',
};

/** Learning spotlight presets (PRD.md §5.1, DESIGN.md §6 zone 2). */
export const FOCUS_PRESETS: readonly Preset[] = [
  {
    ...PRESET_COMMON,
    slug: 'valid-parentheses',
    label: 'Valid Parentheses',
    title: 'Valid Parentheses',
    language: 'python',
    difficulty: 'Easy',
    code: [
      'def is_valid(s: str) -> bool:',
      '    pairs = {")": "(", "]": "[", "}": "{"}',
      '    stack = []',
      '    for ch in s:',
      '        if ch in pairs:',
      '            if not stack or stack[-1] != pairs[ch]:',
      '                return False',
      '            stack.pop()',
      '        else:',
      '            stack.append(ch)',
      '    return not stack',
      '',
      'print(is_valid(s))',
    ].join('\n'),
    input: { s: '({[]})' },
  },
  {
    ...PRESET_COMMON,
    slug: 'next-greater-element',
    label: 'Next Greater Element',
    title: 'Next Greater Element',
    language: 'python',
    difficulty: 'Medium',
    code: [
      'def next_greater(nums):',
      '    res = [-1] * len(nums)',
      '    stack = []  # indices, decreasing values',
      '    for i, n in enumerate(nums):',
      '        while stack and nums[stack[-1]] < n:',
      '            res[stack.pop()] = n',
      '        stack.append(i)',
      '    return res',
      '',
      'print(next_greater(nums))',
    ].join('\n'),
    input: { nums: '[2, 7, 4, 1, 5]' },
  },
  {
    ...PRESET_COMMON,
    slug: 'queue-using-two-stacks',
    label: 'Queue using Two Stacks',
    title: 'Queue using Two Stacks',
    language: 'javascript',
    difficulty: 'Medium',
    code: [
      'class QueueUsingStacks {',
      '  constructor() { this.in = []; this.out = []; }',
      '  enqueue(x) { this.in.push(x); }',
      '  dequeue() {',
      '    if (this.out.length === 0)',
      '      while (this.in.length) this.out.push(this.in.pop());',
      '    return this.out.pop();',
      '  }',
      '}',
    ].join('\n'),
    input: { ops: 'enqueue 1, enqueue 2, dequeue, enqueue 3, dequeue' },
  },
];

/** Saved dry-run rows for the Library and Home revision strip. */
export const MOCK_DRY_RUNS: readonly DryRunSummary[] = [
  {
    id: 12,
    title: 'Valid Parentheses',
    topicSlug: 'stack-queues',
    difficulty: 'Easy',
    language: 'python',
    engine: 'deterministic',
    keyInsight: 'Match closing brackets against stack top immediately.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    lastRevisedAt: '2026-12-23T10:00:00.000Z',
    updatedAt: '2026-12-23T10:00:00.000Z',
  },
  {
    id: 11,
    title: 'Next Greater Element',
    topicSlug: 'stack-queues',
    difficulty: 'Medium',
    language: 'python',
    engine: 'deterministic',
    keyInsight: 'Keep a monotonic decreasing stack of unresolved indices.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    lastRevisedAt: null,
    updatedAt: '2026-12-22T19:30:00.000Z',
  },
  {
    id: 10,
    title: 'Queue using Two Stacks',
    topicSlug: 'stack-queues',
    difficulty: 'Medium',
    language: 'javascript',
    engine: 'deterministic',
    keyInsight: 'Only transfer when the out stack is empty.',
    timeComplexity: 'O(1) amortized',
    spaceComplexity: 'O(n)',
    lastRevisedAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-21T10:15:00.000Z',
  },
  {
    id: 9,
    title: 'Longest Substring Without Repeating',
    topicSlug: 'sliding-window-two-pointer',
    difficulty: 'Medium',
    language: 'python',
    engine: 'deterministic',
    keyInsight: 'Shrink the window only as far as the last duplicate index.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    lastRevisedAt: '2026-12-22T20:45:00.000Z',
    updatedAt: '2026-12-22T20:45:00.000Z',
  },
  {
    id: 8,
    title: 'Two Sum',
    topicSlug: 'hashing',
    difficulty: 'Easy',
    language: 'javascript',
    engine: 'deterministic',
    keyInsight: 'Store complements in a map as you scan once.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    lastRevisedAt: '2026-12-11T08:20:00.000Z',
    updatedAt: '2026-12-20T15:40:00.000Z',
  },
  {
    id: 7,
    title: 'Coin Change',
    topicSlug: 'greedy',
    difficulty: 'Medium',
    language: 'cpp',
    engine: 'ai_beta',
    keyInsight: 'Greedy fails on arbitrary coins; DP is the safe route.',
    timeComplexity: 'O(n·k)',
    spaceComplexity: 'O(n)',
    lastRevisedAt: null,
    updatedAt: '2026-12-12T14:10:00.000Z',
  },
  {
    id: 6,
    title: 'Reverse Linked List',
    topicSlug: 'linked-list',
    difficulty: 'Easy',
    language: 'python',
    engine: 'deterministic',
    keyInsight: 'Hold next before rewiring current.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    lastRevisedAt: '2026-12-10T09:30:00.000Z',
    updatedAt: '2026-12-19T09:30:00.000Z',
  },
  {
    id: 5,
    title: 'Binary Search',
    topicSlug: 'binary-search',
    difficulty: 'Easy',
    language: 'python',
    engine: 'deterministic',
    keyInsight: 'Track the invariant: the answer stays inside [lo, hi].',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    lastRevisedAt: null,
    updatedAt: '2026-12-18T17:05:00.000Z',
  },
];

/** Topic rows enriched with saved counts (Home zone grid + search palette). */
export interface TopicWithStats extends Topic {
  savedCount: number;
  lastRevisedAt: string | null;
}

export const TOPICS_WITH_STATS: readonly TopicWithStats[] = TOPICS.map((topic) => {
  const stat = TOPIC_STATS.find((s) => s.slug === topic.slug);
  return {
    ...topic,
    savedCount: stat?.savedCount ?? 0,
    lastRevisedAt: stat?.lastRevisedAt ?? null,
  };
});
