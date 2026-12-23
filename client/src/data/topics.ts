// client/src/data/topics.ts
//
// The 11 syllabus topics from PRD.md §4, mirroring the seed rows in
// server/src/db/schema.sql (see SCHEMA.md). Slugs must stay identical
// across client, server, and MySQL.

export interface Topic {
  slug: string;
  name: string;
  sortOrder: number;
  isCurrentFocus: boolean;
}

export const TOPICS: readonly Topic[] = [
  { slug: 'sorting', name: 'Sorting', sortOrder: 1, isCurrentFocus: false },
  { slug: 'arrays', name: 'Arrays', sortOrder: 2, isCurrentFocus: false },
  { slug: 'hashing', name: 'Hashing', sortOrder: 3, isCurrentFocus: false },
  { slug: 'binary-search', name: 'Binary Search', sortOrder: 4, isCurrentFocus: false },
  { slug: 'strings', name: 'Strings (Basic and Medium)', sortOrder: 5, isCurrentFocus: false },
  { slug: 'recursion', name: 'Recursion', sortOrder: 6, isCurrentFocus: false },
  { slug: 'linked-list', name: 'Linked-List', sortOrder: 7, isCurrentFocus: false },
  { slug: 'bit-manipulation', name: 'Bit Manipulation', sortOrder: 8, isCurrentFocus: false },
  { slug: 'greedy', name: 'Greedy Algorithms', sortOrder: 9, isCurrentFocus: false },
  { slug: 'sliding-window-two-pointer', name: 'Sliding Window / 2 Pointer', sortOrder: 10, isCurrentFocus: false },
  { slug: 'stack-queues', name: 'Stack / Queues', sortOrder: 11, isCurrentFocus: true },
] as const;

export const CURRENT_FOCUS_TOPIC: Topic = TOPICS.find((t) => t.isCurrentFocus) ?? TOPICS[0];

export const topicBySlug = (slug: string): Topic | undefined =>
  TOPICS.find((t) => t.slug === slug);
