import { useCallback, useEffect, useRef, useState } from 'react';
import { runAlgorithm } from '../algorithms/index.js';
import {
  createInitialPlaybackState,
  stepBackward,
  stepForward,
} from '../utils/stepEngine.js';

/**
 * Converts speed slider (1..100) into a frame delay in milliseconds.
 * Slow end feels deliberate for teaching; fast end runs crisply for large arrays.
 */
export function speedToDelayMs(speed) {
  const clamped = Math.max(1, Math.min(100, speed));
  // Smooth exponential curve: 1 -> ~650ms, 50 -> ~90ms, 100 -> ~8ms
  return Math.round(650 * Math.pow(0.012, (clamped - 1) / 99));
}

export function useSorting({ initialArray, algorithmId, speed, onStep }) {
  const [sourceArray, setSourceArray] = useState(initialArray);
  const [playback, setPlayback] = useState(() => createInitialPlaybackState(initialArray));
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'completed'
  const [elapsedMs, setElapsedMs] = useState(0);
  const [runSummary, setRunSummary] = useState(null);
  const [totalSteps, setTotalSteps] = useState(0);

  const stepsRef = useRef([]);
  const playbackRef = useRef(playback);
  const sourceArrayRef = useRef(sourceArray);
  const algorithmIdRef = useRef(algorithmId);
  const algorithmMetaRef = useRef({ executionMs: 0, totals: null });
  const timerRef = useRef(null);
  const clockStartRef = useRef(null);
  const accumulatedMsRef = useRef(0);
  const statusRef = useRef('idle');
  const speedRef = useRef(speed);
  const onStepRef = useRef(onStep);

  playbackRef.current = playback;
  sourceArrayRef.current = sourceArray;
  algorithmIdRef.current = algorithmId;
  statusRef.current = status;
  speedRef.current = speed;
  onStepRef.current = onStep;

  const clearScheduledTick = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pauseClock = useCallback(() => {
    if (clockStartRef.current !== null) {
      accumulatedMsRef.current += performance.now() - clockStartRef.current;
      clockStartRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }
  }, []);

  const resumeClock = useCallback(() => {
    if (clockStartRef.current === null) {
      clockStartRef.current = performance.now();
    }
  }, []);

  // Update displayed elapsed time smoothly while actively running
  useEffect(() => {
    if (status !== 'running') return undefined;

    const interval = setInterval(() => {
      if (clockStartRef.current !== null) {
        setElapsedMs(accumulatedMsRef.current + (performance.now() - clockStartRef.current));
      }
    }, 50);

    return () => clearInterval(interval);
  }, [status]);

  const finishRun = useCallback(
    (finalState) => {
      clearScheduledTick();
      pauseClock();
      setStatus('completed');
      statusRef.current = 'completed';
      setRunSummary({
        algorithmId: algorithmIdRef.current,
        arraySize: sourceArrayRef.current.length,
        comparisons: finalState.metrics.comparisons,
        swaps: finalState.metrics.swaps,
        writes: finalState.metrics.writes,
        arrayAccesses: finalState.metrics.arrayAccesses,
        animatedDurationMs: accumulatedMsRef.current,
        computeTimeMs: algorithmMetaRef.current.executionMs,
        totalSteps: stepsRef.current.length,
      });
    },
    [clearScheduledTick, pauseClock]
  );

  // Compile operation trace lazily so start/step always matches the latest array & algorithm
  const ensurePrepared = useCallback(() => {
    if (stepsRef.current.length > 0) return stepsRef.current;

    const result = runAlgorithm(algorithmIdRef.current, sourceArrayRef.current);
    stepsRef.current = result.steps;
    algorithmMetaRef.current = {
      executionMs: result.executionMs,
      totals: result.totals,
    };
    setTotalSteps(result.steps.length);
    return result.steps;
  }, []);

  const scheduleNextTick = useCallback(() => {
    clearScheduledTick();
    const delay = speedToDelayMs(speedRef.current);

    timerRef.current = setTimeout(() => {
      if (statusRef.current !== 'running') return;

      const steps = stepsRef.current;
      const current = playbackRef.current;

      if (current.stepIndex >= steps.length - 1) {
        finishRun(current);
        return;
      }

      const next = stepForward(current, steps);
      playbackRef.current = next;
      setPlayback(next);

      if (onStepRef.current && next.currentStep) {
        onStepRef.current(next.currentStep, next.array, delay);
      }

      if (next.completed || next.stepIndex >= steps.length - 1) {
        finishRun(next);
      } else {
        scheduleNextTick();
      }
    }, delay);
  }, [clearScheduledTick, finishRun]);

  const start = useCallback(() => {
    if (statusRef.current === 'running') return;

    const steps = ensurePrepared();
    if (steps.length === 0) return;

    if (statusRef.current === 'completed') {
      accumulatedMsRef.current = 0;
      setElapsedMs(0);
      setRunSummary(null);
      const fresh = createInitialPlaybackState(sourceArrayRef.current);
      playbackRef.current = fresh;
      setPlayback(fresh);
    }

    setStatus('running');
    statusRef.current = 'running';
    resumeClock();
    scheduleNextTick();
  }, [ensurePrepared, resumeClock, scheduleNextTick]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    clearScheduledTick();
    pauseClock();
    setStatus('paused');
    statusRef.current = 'paused';
  }, [clearScheduledTick, pauseClock]);

  const togglePlayPause = useCallback(() => {
    if (statusRef.current === 'running') {
      pause();
    } else {
      start();
    }
  }, [pause, start]);

  const reset = useCallback(
    (nextArray = sourceArrayRef.current) => {
      clearScheduledTick();
      clockStartRef.current = null;
      accumulatedMsRef.current = 0;
      stepsRef.current = [];
      algorithmMetaRef.current = { executionMs: 0, totals: null };
      const fresh = createInitialPlaybackState(nextArray);
      sourceArrayRef.current = nextArray;
      playbackRef.current = fresh;
      setTotalSteps(0);
      setSourceArray(nextArray);
      setPlayback(fresh);
      setStatus('idle');
      statusRef.current = 'idle';
      setElapsedMs(0);
      setRunSummary(null);
    },
    [clearScheduledTick]
  );

  // Reset compiled steps cleanly whenever algorithm changes
  useEffect(() => {
    clearScheduledTick();
    clockStartRef.current = null;
    accumulatedMsRef.current = 0;
    stepsRef.current = [];
    algorithmMetaRef.current = { executionMs: 0, totals: null };
    const fresh = createInitialPlaybackState(sourceArrayRef.current);
    playbackRef.current = fresh;
    setTotalSteps(0);
    setPlayback(fresh);
    setStatus('idle');
    statusRef.current = 'idle';
    setElapsedMs(0);
    setRunSummary(null);
  }, [algorithmId, clearScheduledTick]);

  const nextStep = useCallback(() => {
    if (statusRef.current === 'running') {
      pause();
    }

    const steps = ensurePrepared();
    const current = playbackRef.current;
    if (current.stepIndex >= steps.length - 1) return;

    const next = stepForward(current, steps);
    playbackRef.current = next;
    setPlayback(next);

    if (onStepRef.current && next.currentStep) {
      onStepRef.current(next.currentStep, next.array, 120);
    }

    if (next.completed || next.stepIndex >= steps.length - 1) {
      finishRun(next);
    } else {
      setStatus('paused');
      statusRef.current = 'paused';
    }
  }, [ensurePrepared, finishRun, pause]);

  const prevStep = useCallback(() => {
    if (statusRef.current === 'running') {
      pause();
    }

    const steps = stepsRef.current;
    const current = playbackRef.current;
    if (steps.length === 0 || current.stepIndex < 0) return;

    const reverted = stepBackward(current, steps);
    playbackRef.current = reverted;
    setPlayback(reverted);
    setRunSummary(null);
    const nextStatus = reverted.stepIndex < 0 ? 'idle' : 'paused';
    setStatus(nextStatus);
    statusRef.current = nextStatus;
  }, [pause]);

  useEffect(() => {
    return () => {
      clearScheduledTick();
    };
  }, [clearScheduledTick]);

  return {
    sourceArray,
    playback,
    status,
    elapsedMs,
    runSummary,
    totalSteps,
    start,
    pause,
    togglePlayPause,
    reset,
    nextStep,
    prevStep,
  };
}
