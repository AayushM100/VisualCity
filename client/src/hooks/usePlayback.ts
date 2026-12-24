// client/src/hooks/usePlayback.ts
//
// Trace playback controller. Interval lives inside one clean useEffect;
// stepping always uses functional state updates, so no render loops
// (AGENTS.md error-prevention checklist).

import { useCallback, useEffect, useMemo, useState } from 'react';

export type PlaySpeed = 0.5 | 1 | 1.5 | 2;

const SPEED_MS: Record<PlaySpeed, number> = {
  0.5: 1400,
  1: 700,
  1.5: 466,
  2: 350,
};

export function usePlayback(frameCount: number) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaySpeed>(1);
  const [bookmarks, setBookmarks] = useState<number[]>([]);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
    setBookmarks([]);
  }, [frameCount]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= frameCount - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, SPEED_MS[speed]);
    return () => window.clearInterval(id);
  }, [playing, speed, frameCount]);

  const next = useCallback(() => {
    setPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, frameCount - 1));
  }, [frameCount]);

  const prev = useCallback(() => {
    setPlaying(false);
    setStepIndex((p) => Math.max(p - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setStepIndex(0);
  }, []);

  const scrub = useCallback(
    (index: number) => {
      setPlaying(false);
      setStepIndex(Math.max(0, Math.min(index, frameCount - 1)));
    },
    [frameCount],
  );

  const toggleBookmark = useCallback(() => {
    setBookmarks((marks) =>
      marks.includes(stepIndex)
        ? marks.filter((m) => m !== stepIndex)
        : [...marks, stepIndex].sort((a, b) => a - b),
    );
  }, [stepIndex]);

  const togglePlay = useCallback(() => {
    setStepIndex((p) => (p >= frameCount - 1 ? 0 : p)); // replay from the top
    setPlaying((p) => !p);
  }, [frameCount]);

  return useMemo(
    () => ({
      stepIndex,
      playing,
      speed,
      bookmarks,
      setSpeed,
      next,
      prev,
      reset,
      scrub,
      toggleBookmark,
      togglePlay,
    }),
    [stepIndex, playing, speed, bookmarks, next, prev, reset, scrub, toggleBookmark, togglePlay],
  );
}
