// client/src/types/trace.ts
//
// Canonical TraceBundle / TraceFrame contract for Visualcity.
// Mirrors the "Snapshot Flipbook" model in ARCHITECTURE.md:
// every frame is fully self-contained so backward scrubbing simply
// renders frames[n] with zero recomputation.
//
// Contract Sync Check (SKILLS.md): any field change here must be
// mirrored in ARCHITECTURE.md and server/src/tracers/python_tracer.py.

/** Supported source languages. */
export type SourceLanguage = 'cpp' | 'python' | 'javascript';

/** Tracer engine that produced the bundle. */
export type TraceEngine = 'deterministic' | 'ai_beta';

/** Structure kinds renderable on the dry-run canvas. */
export type StructureKind =
  | 'array'
  | 'stack'
  | 'queue'
  | 'hashmap'
  | 'linked_list'
  | 'tree'
  | 'string'
  | 'bits';

/** Semantic event operations recorded between frames. */
export type TraceEventOp =
  | 'push'
  | 'pop'
  | 'enqueue'
  | 'dequeue'
  | 'set'
  | 'swap'
  | 'compare'
  | 'pointer'
  | 'link'
  | 'unlink'
  | 'node_add'
  | 'node_remove'
  | 'call'
  | 'return'
  | 'mark';

/** Scalar or compound canvas value. Kept JSON-serializable. */
export type TraceValue =
  | string
  | number
  | boolean
  | null
  | TraceValue[]
  | { [key: string]: TraceValue };

/**
 * Stable identity for an item inside a structure.
 * NEVER key array/stack/queue items by raw value: duplicates break swaps.
 */
export type ItemId = string;

/** One element of an array/string/bits structure snapshot. */
export interface TraceItem {
  itemId: ItemId;
  value: TraceValue;
}

/** Key/value entry snapshot inside a hashmap structure. */
export interface TraceHashEntry {
  itemId: ItemId;
  key: string;
  value: TraceValue;
}

/** One node of a linked list snapshot, ordered head to tail. */
export interface TraceListNode {
  itemId: ItemId;
  value: TraceValue;
}

/** One node of a tree snapshot (children reference sibling itemIds). */
export interface TraceTreeNode {
  itemId: ItemId;
  value: TraceValue;
  children: ItemId[];
}

/**
 * Fully materialized structure snapshot for a single frame.
 * Discriminated by `type` so renderers narrow with a switch.
 */
export type TraceStructure =
  | { id: string; type: 'array' | 'string' | 'bits'; label: string; items: TraceItem[] }
  | { id: string; type: 'stack' | 'queue'; label: string; items: TraceItem[] }
  | { id: string; type: 'hashmap'; label: string; entries: TraceHashEntry[] }
  | { id: string; type: 'linked_list'; label: string; nodes: TraceListNode[] }
  | { id: string; type: 'tree'; label: string; nodes: TraceTreeNode[] };

/** A single recorded event that produced the frame it belongs to. */
export interface TraceEvent {
  op: TraceEventOp;
  /** Structure id the event targets, matching TraceStructure.id. */
  target: string;
  value?: TraceValue;
  itemId?: ItemId;
  /** Secondary target for swaps/links (e.g. index or partner itemId). */
  toItem?: ItemId;
}

/**
 * One self-contained playback frame.
 * Rendering frame N must never require reading frame N-1.
 */
export interface TraceFrame {
  /** Zero-based position within bundle.frames. */
  stepIndex: number;
  /** 1-based source line currently executing (drives editor highlight). */
  line: number;
  /** Complete watch-variable snapshot for this step. */
  watch: Record<string, TraceValue>;
  /** Complete structure snapshots for this step. */
  structures: TraceStructure[];
  /** Events that produced this frame from the previous one. */
  events: TraceEvent[];
  /** One-line, plain-English reason for this step. */
  why: string;
}

/** Plain-English algorithm companion (Algorithm tab). */
export interface TraceAlgorithm {
  goal: string;
  intuition: string;
  steps: string[];
  edgeCases: string[];
}

/** One language-agnostic pseudocode line mapped to source lines. */
export interface TracePseudocodeLine {
  text: string;
  sourceLines: number[];
}

/** Auto-generated SVG flowchart contract (Flowchart tab). */
export interface TraceFlowchart {
  nodes: { id: string; kind: 'start' | 'end' | 'process' | 'decision'; label: string }[];
  edges: { from: string; to: string; label?: 'Yes' | 'No' }[];
}

/** Metadata describing the traced problem and engine provenance. */
export interface TraceMeta {
  title: string;
  topicSlug: string;
  language: SourceLanguage;
  engine: TraceEngine;
  /** Total number of frames; equals bundle.frames.length. */
  frameCount: number;
}

/**
 * Universal trace contract emitted by every tracer (Python subprocess,
 * JS sandbox runner, C++ AI fallback) and stored verbatim in MySQL
 * `dry_runs.trace_bundle` for zero-compute replay.
 */
export interface TraceBundle {
  version: 1;
  meta: TraceMeta;
  /** Source code the trace was recorded from. */
  code: string;
  /** Custom input payload the run was executed against. */
  input: Record<string, TraceValue>;
  /** Ordered playback frames. */
  frames: TraceFrame[];
  algorithm: TraceAlgorithm;
  pseudocode: TracePseudocodeLine[];
  flowchart: TraceFlowchart;
}
