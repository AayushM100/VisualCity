// client/src/data/traceFixtures.ts
//
// Hand-written TraceBundle fixtures (AGENTS.md: wire real sample fixtures
// during frontend-only phases). The Valid Parentheses dry run follows the
// reference screen in DESIGN.md §9.2 exactly: input ({[]}), one step per
// character, every frame self-contained, items keyed by stable itemId.

import type { TraceBundle, TraceFrame, TraceStructure } from '../types/trace';

const CODE = [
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
].join('\n');

const inputChars = ['(', '{', '[', ']', '}', ')'];

/** Full stack snapshot helper: builds a stack structure from itemIds. */
const stackStructure = (ids: string[]): TraceStructure => ({
  id: 'st',
  type: 'stack',
  label: 'stack',
  items: ids.map((id) => ({ itemId: id, value: id })),
});

const stringStructure: TraceStructure = {
  id: 's',
  type: 'string',
  label: 's',
  items: inputChars.map((ch, i) => ({ itemId: `s-${i}`, value: ch })),
};

const emptyFrame = (stepIndex: number): TraceFrame => ({
  stepIndex,
  line: 4,
  watch: {},
  structures: [stringStructure, stackStructure([])],
  events: [],
  why: 'Start of the dry run: nothing is on the stack yet.',
});

const buildFrames = (): TraceFrame[] => {
  const frames: TraceFrame[] = [emptyFrame(0)];
  const stack: string[] = [];
  const lines = [10, 10, 10, 8, 8, 8, 11];
  const watchKeys = ['ch', 'top', 'matched'];
  const watchValues: Record<string, string | number | boolean>[] = [
    { ch: '(', open: '(' },
    { ch: '{', open: '{' },
    { ch: '[', open: '[' },
    { ch: ']', top: '[', matched: true },
    { ch: '}', top: '{', matched: true },
    { ch: ')', top: '(', matched: true },
    { result: 'True' },
  ];
  const whys = [
    '( is an opening bracket, so push it.',
    '{ is an opening bracket, so push it.',
    '[ is an opening bracket, so push it.',
    '] closes the latest open bracket, so pop [.',
    '} closes the latest open bracket, so pop {.',
    ') closes the latest open bracket, so pop (.',
    'Stack is empty, so the string is valid.',
  ];
  const eventsByStep: TraceFrame['events'][] = [
    [{ op: 'push', target: 'st', value: '(', itemId: '(' }],
    [{ op: 'push', target: 'st', value: '{', itemId: '{' }],
    [{ op: 'push', target: 'st', value: '[', itemId: '[' }],
    [{ op: 'compare', target: 'st', value: ']', itemId: '[' }, { op: 'pop', target: 'st', value: '[', itemId: '[' }],
    [{ op: 'compare', target: 'st', value: '}', itemId: '{' }, { op: 'pop', target: 'st', value: '{', itemId: '{' }],
    [{ op: 'compare', target: 'st', value: ')', itemId: '(' }, { op: 'pop', target: 'st', value: '(', itemId: '(' }],
    [{ op: 'mark', target: 'st', value: true }],
  ];

  for (let i = 0; i < 7; i += 1) {
    if (eventsByStep[i].some((e) => e.op === 'pop')) stack.pop();
    if (eventsByStep[i].some((e) => e.op === 'push')) {
      const pushValue = String(eventsByStep[i].find((e) => e.op === 'push')?.value ?? '');
      stack.push(pushValue);
    }
    const watch: Record<string, string | number | boolean> = {};
    Object.entries(watchValues[i]).forEach(([k, v], idx) => {
      watch[watchKeys[idx] ?? k] = v;
    });
    frames.push({
      stepIndex: i + 1,
      line: lines[i],
      watch,
      structures: [stringStructure, stackStructure([...stack])],
      events: eventsByStep[i],
      why: whys[i],
    });
  }
  return frames;
};

export const VALID_PARENTHESES_BUNDLE: TraceBundle = {
  version: 1,
  meta: {
    title: 'Valid Parentheses',
    topicSlug: 'stack-queues',
    language: 'python',
    engine: 'deterministic',
    frameCount: 8,
  },
  code: CODE,
  input: { s: '({[]})' },
  frames: buildFrames(),
  algorithm: {
    goal: 'Decide whether every bracket in the string closes in the right order.',
    intuition:
      'The most recently opened bracket must be the first one closed, so a stack mirrors the nesting.',
    steps: [
      'Scan the string one character at a time.',
      'Push every opening bracket onto the stack.',
      'On a closing bracket, compare it with the stack top.',
      'If they match, pop; otherwise the string is invalid.',
      'The string is valid exactly when the stack ends empty.',
    ],
    edgeCases: [
      'A closing bracket with an empty stack fails immediately.',
      'Leftover opening brackets at the end mean the string is invalid.',
      'Characters other than brackets pass through untouched.',
    ],
  },
  pseudocode: [
    { text: 'WHILE characters remain', sourceLines: [4] },
    { text: '  IF character is an opening bracket', sourceLines: [5, 9, 10] },
    { text: '    PUSH it onto the stack', sourceLines: [10] },
    { text: '  ELSE it is a closing bracket', sourceLines: [5] },
    { text: '    IF stack is empty or top does not match', sourceLines: [6, 7] },
    { text: '      RETURN false', sourceLines: [7] },
    { text: '    POP the matching bracket', sourceLines: [8] },
    { text: 'RETURN stack is empty', sourceLines: [11] },
  ],
  flowchart: {
    nodes: [
      { id: 'start', kind: 'start', label: 'Start scan' },
      { id: 'classify', kind: 'decision', label: 'Opening bracket?' },
      { id: 'push', kind: 'process', label: 'PUSH onto stack' },
      { id: 'match', kind: 'decision', label: 'Top matches?' },
      { id: 'pop', kind: 'process', label: 'POP the pair' },
      { id: 'fail', kind: 'process', label: 'Return false' },
      { id: 'end', kind: 'decision', label: 'More characters?' },
      { id: 'done', kind: 'end', label: 'Return stack empty' },
    ],
    edges: [
      { from: 'start', to: 'classify' },
      { from: 'classify', to: 'push', label: 'Yes' },
      { from: 'classify', to: 'match', label: 'No' },
      { from: 'push', to: 'end' },
      { from: 'match', to: 'pop', label: 'Yes' },
      { from: 'match', to: 'fail', label: 'No' },
      { from: 'pop', to: 'end' },
      { from: 'end', to: 'classify', label: 'Yes' },
      { from: 'end', to: 'done', label: 'No' },
    ],
  },
};
