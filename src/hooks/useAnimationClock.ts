import { useEffect, useRef, useState } from 'react';

interface ClockControls {
  timeRef: React.MutableRefObject<number>;
  tick: number;
  resetClock: () => void;
  stepOnce: (delta?: number) => void;
}

/**
 * Shared animation clock using requestAnimationFrame.
 * Provides a high-frequency mutable ref for smooth canvas rendering
 * and a throttled tick counter for lightweight React overlays.
 */
export function useAnimationClock(isPlaying: boolean, speed: number): ClockControls {
  const timeRef = useRef<number>(0);
  const lastFrameRef = useRef<number | null>(null);
  const speedRef = useRef<number>(speed);
  const [tick, setTick] = useState(0);
  const lastTickEmitRef = useRef(0);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    let rafId = 0;

    const loop = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = now;
      timeRef.current += dt * speedRef.current;

      if (now - lastTickEmitRef.current > 80) {
        lastTickEmitRef.current = now;
        setTick((v) => v + 1);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const resetClock = () => {
    timeRef.current = 0;
    lastFrameRef.current = null;
    setTick((v) => v + 1);
  };

  const stepOnce = (delta = 0.25) => {
    timeRef.current += delta;
    setTick((v) => v + 1);
  };

  return { timeRef, tick, resetClock, stepOnce };
}
