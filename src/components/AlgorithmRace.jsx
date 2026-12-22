import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Dices, Swords, Trophy, Info } from 'lucide-react';
import {
  BarChart,
  Bar as RechartsBar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ALGORITHM_LIST, ALGORITHM_MAP } from '../utils/complexityData.js';
import { runAlgorithm } from '../algorithms/index.js';
import { generateRandomArray } from '../utils/generateArray.js';
import { createInitialPlaybackState, stepForward } from '../utils/stepEngine.js';
import { speedToDelayMs } from '../hooks/useSorting.js';
import { Visualizer } from './Visualizer.jsx';

export function AlgorithmRace({ sharedInitialArray, onUpdateSharedArray, onStep }) {
  const [leftAlgo, setLeftAlgo] = useState('bubble');
  const [rightAlgo, setRightAlgo] = useState('quick');
  const [raceSize, setRaceSize] = useState(Math.min(40, Math.max(12, sharedInitialArray.length)));
  const [speed, setSpeed] = useState(65);
  const [raceArray, setRaceArray] = useState(() => sharedInitialArray);

  const [leftState, setLeftState] = useState(() => createInitialPlaybackState(sharedInitialArray));
  const [rightState, setRightState] = useState(() => createInitialPlaybackState(sharedInitialArray));
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'completed'
  const [raceResults, setRaceResults] = useState(null);

  const leftStepsRef = useRef([]);
  const rightStepsRef = useRef([]);
  const leftStateRef = useRef(leftState);
  const rightStateRef = useRef(rightState);
  const leftMetaRef = useRef({ executionMs: 0 });
  const rightMetaRef = useRef({ executionMs: 0 });
  const timerRef = useRef(null);
  const statusRef = useRef('idle');
  const speedRef = useRef(speed);
  const onStepRef = useRef(onStep);

  leftStateRef.current = leftState;
  rightStateRef.current = rightState;
  statusRef.current = status;
  speedRef.current = speed;
  onStepRef.current = onStep;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetRace = useCallback(
    (nextArr = raceArray) => {
      clearTimer();
      leftStepsRef.current = [];
      rightStepsRef.current = [];
      const freshLeft = createInitialPlaybackState(nextArr);
      const freshRight = createInitialPlaybackState(nextArr);
      leftStateRef.current = freshLeft;
      rightStateRef.current = freshRight;
      setRaceArray(nextArr);
      setLeftState(freshLeft);
      setRightState(freshRight);
      setStatus('idle');
      statusRef.current = 'idle';
      setRaceResults(null);
    },
    [clearTimer, raceArray]
  );

  // Sync if user changes algorithm pair
  useEffect(() => {
    resetRace(raceArray);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leftAlgo, rightAlgo]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const scheduleTick = useCallback(() => {
    clearTimer();
    const delay = speedToDelayMs(speedRef.current);

    timerRef.current = setTimeout(() => {
      if (statusRef.current !== 'running') return;

      const lSteps = leftStepsRef.current;
      const rSteps = rightStepsRef.current;

      const curLeft = leftStateRef.current;
      const leftCanAdvance = !curLeft.completed && curLeft.stepIndex < lSteps.length - 1;
      const nextLeft = leftCanAdvance ? stepForward(curLeft, lSteps) : curLeft;
      const leftDone = nextLeft.completed || nextLeft.stepIndex >= lSteps.length - 1;

      const curRight = rightStateRef.current;
      const rightCanAdvance = !curRight.completed && curRight.stepIndex < rSteps.length - 1;
      const nextRight = rightCanAdvance ? stepForward(curRight, rSteps) : curRight;
      const rightDone = nextRight.completed || nextRight.stepIndex >= rSteps.length - 1;

      leftStateRef.current = nextLeft;
      rightStateRef.current = nextRight;
      setLeftState(nextLeft);
      setRightState(nextRight);

      if (onStepRef.current) {
        if (leftCanAdvance && nextLeft.currentStep) {
          onStepRef.current(nextLeft.currentStep, nextLeft.array, delay);
        }
        if (rightCanAdvance && nextRight.currentStep) {
          onStepRef.current(nextRight.currentStep, nextRight.array, delay);
        }
      }

      if (leftDone && rightDone) {
        setStatus('completed');
        statusRef.current = 'completed';
        setRaceResults({
          left: {
            id: leftAlgo,
            name: ALGORITHM_MAP[leftAlgo].name,
            steps: lSteps.length,
            executionMs: leftMetaRef.current.executionMs,
            metrics: nextLeft.metrics,
          },
          right: {
            id: rightAlgo,
            name: ALGORITHM_MAP[rightAlgo].name,
            steps: rSteps.length,
            executionMs: rightMetaRef.current.executionMs,
            metrics: nextRight.metrics,
          },
        });
      } else {
        scheduleTick();
      }
    }, delay);
  }, [clearTimer, leftAlgo, rightAlgo]);

  const handleStart = () => {
    if (status === 'running') return;

    if (leftStepsRef.current.length === 0 || rightStepsRef.current.length === 0 || status === 'completed') {
      const leftRun = runAlgorithm(leftAlgo, raceArray);
      const rightRun = runAlgorithm(rightAlgo, raceArray);
      leftStepsRef.current = leftRun.steps;
      rightStepsRef.current = rightRun.steps;
      leftMetaRef.current = { executionMs: leftRun.executionMs };
      rightMetaRef.current = { executionMs: rightRun.executionMs };

      if (status === 'completed') {
        const freshLeft = createInitialPlaybackState(raceArray);
        const freshRight = createInitialPlaybackState(raceArray);
        leftStateRef.current = freshLeft;
        rightStateRef.current = freshRight;
        setLeftState(freshLeft);
        setRightState(freshRight);
        setRaceResults(null);
      }
    }

    setStatus('running');
    statusRef.current = 'running';
    scheduleTick();
  };

  const handlePause = () => {
    clearTimer();
    setStatus('paused');
    statusRef.current = 'paused';
  };

  const handleGenerate = () => {
    const fresh = generateRandomArray(raceSize, 5, 100);
    onUpdateSharedArray?.(fresh);
    resetRace(fresh);
  };

  const handleSizeChange = (size) => {
    setRaceSize(size);
    const fresh = generateRandomArray(size, 5, 100);
    onUpdateSharedArray?.(fresh);
    resetRace(fresh);
  };

  const leftMeta = ALGORITHM_MAP[leftAlgo];
  const rightMeta = ALGORITHM_MAP[rightAlgo];
  const isRunning = status === 'running';

  const winnerByOps = raceResults
    ? raceResults.left.steps < raceResults.right.steps
      ? raceResults.left.name
      : raceResults.right.steps < raceResults.left.steps
        ? raceResults.right.name
        : 'Tie'
    : null;

  const comparisonChartData = raceResults
    ? [
        {
          metric: 'Comparisons',
          [leftMeta.shortName]: raceResults.left.metrics?.comparisons ?? 0,
          [rightMeta.shortName]: raceResults.right.metrics?.comparisons ?? 0,
        },
        {
          metric: 'Swaps/Writes',
          [leftMeta.shortName]:
            (raceResults.left.metrics?.swaps ?? 0) + (raceResults.left.metrics?.writes ?? 0),
          [rightMeta.shortName]:
            (raceResults.right.metrics?.swaps ?? 0) + (raceResults.right.metrics?.writes ?? 0),
        },
        {
          metric: 'Accesses',
          [leftMeta.shortName]: raceResults.left.metrics?.arrayAccesses ?? 0,
          [rightMeta.shortName]: raceResults.right.metrics?.arrayAccesses ?? 0,
        },
      ]
    : [];

  return (
    <div className="space-y-5">
      {/* Intro */}
      <section className="rounded-xl border border-line bg-card p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <Swords className="h-4 w-4 text-accent-light" />
              <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Side-by-Side Comparison
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">Algorithm Race</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Both algorithms run independently on an identical snapshot of {raceArray.length}{' '}
              elements, advancing one recorded operation per tick.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isRunning ? (
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-text-primary transition-colors hover:bg-accent-hover"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {status === 'paused' ? 'Resume Race' : status === 'completed' ? 'Race Again' : 'Start Race'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePause}
                className="inline-flex items-center gap-1.5 rounded-lg border border-status-compare/50 bg-status-compare/15 px-4 py-2 text-xs font-semibold text-status-compare transition-colors hover:bg-status-compare/25"
              >
                <Pause className="h-3.5 w-3.5 fill-current" />
                Pause
              </button>
            )}

            <button
              type="button"
              onClick={() => resetRace(raceArray)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary hover:border-zinc-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary hover:border-zinc-600 disabled:opacity-45"
            >
              <Dices className="h-3.5 w-3.5" />
              New Array
            </button>
          </div>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="race-left-algo" className="mb-1 block text-xs font-medium text-text-secondary">
              Contender A
            </label>
            <select
              id="race-left-algo"
              value={leftAlgo}
              disabled={isRunning}
              onChange={(e) => setLeftAlgo(e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
            >
              {ALGORITHM_LIST.map((algo) => (
                <option key={algo.id} value={algo.id}>
                  {algo.name} ({algo.complexity.average})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="race-right-algo" className="mb-1 block text-xs font-medium text-text-secondary">
              Contender B
            </label>
            <select
              id="race-right-algo"
              value={rightAlgo}
              disabled={isRunning}
              onChange={(e) => setRightAlgo(e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
            >
              {ALGORITHM_LIST.map((algo) => (
                <option key={algo.id} value={algo.id}>
                  {algo.name} ({algo.complexity.average})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="race-size" className="text-text-secondary">
                Shared Size
              </label>
              <span className="font-mono font-semibold text-accent-light">{raceSize}</span>
            </div>
            <div className="flex h-[38px] items-center">
              <input
                id="race-size"
                type="range"
                min={8}
                max={60}
                value={raceSize}
                disabled={isRunning}
                onChange={(e) => handleSizeChange(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="race-speed" className="text-text-secondary">
                Race Speed
              </label>
              <span className="font-mono font-semibold text-accent-light">{speed}%</span>
            </div>
            <div className="flex h-[38px] items-center">
              <input
                id="race-speed"
                type="range"
                min={1}
                max={100}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dual Visualizers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2.5">
          <Visualizer
            array={leftState.array}
            activeIndices={leftState.activeIndices}
            activeType={leftState.activeType}
            pivotIndex={leftState.pivotIndex}
            minIndex={leftState.minIndex}
            activeRange={leftState.activeRange}
            sortedIndices={leftState.sortedIndices}
            completed={leftState.completed}
            compact
            title={leftMeta.name}
            transitionMs={speedToDelayMs(speed)}
            badge={
              leftState.completed ? (
                <span className="rounded border border-status-sorted/40 bg-status-sorted/15 px-1.5 py-0.5 text-[10px] font-semibold text-status-sorted">
                  Finished
                </span>
              ) : null
            }
          />
          <RaceStatsRow state={leftState} mutationType={leftMeta.mutationType} />
        </div>

        <div className="space-y-2.5">
          <Visualizer
            array={rightState.array}
            activeIndices={rightState.activeIndices}
            activeType={rightState.activeType}
            pivotIndex={rightState.pivotIndex}
            minIndex={rightState.minIndex}
            activeRange={rightState.activeRange}
            sortedIndices={rightState.sortedIndices}
            completed={rightState.completed}
            compact
            title={rightMeta.name}
            transitionMs={speedToDelayMs(speed)}
            badge={
              rightState.completed ? (
                <span className="rounded border border-status-sorted/40 bg-status-sorted/15 px-1.5 py-0.5 text-[10px] font-semibold text-status-sorted">
                  Finished
                </span>
              ) : null
            }
          />
          <RaceStatsRow state={rightState} mutationType={rightMeta.mutationType} />
        </div>
      </div>

      {/* Results Breakdown */}
      {raceResults && (
        <section className="rounded-xl border border-accent/40 bg-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-status-compare" />
              <h2 className="text-sm font-semibold text-text-primary">Race Results</h2>
            </div>
            <span className="rounded-md border border-status-sorted/40 bg-status-sorted/10 px-2.5 py-1 text-xs font-medium text-status-sorted">
              {winnerByOps === 'Tie'
                ? 'Exact tie in operation count'
                : `Fewest operations: ${winnerByOps}`}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="h-56 lg:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <XAxis dataKey="metric" stroke="#A1A1AA" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(124, 58, 237, 0.08)' }}
                    contentStyle={{
                      backgroundColor: '#18181B',
                      borderColor: '#27272A',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#FAFAFA',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#A1A1AA' }} />
                  <RechartsBar dataKey={leftMeta.shortName} fill="#7C3AED" radius={[4, 4, 0, 0]} />
                  <RechartsBar dataKey={rightMeta.shortName} fill="#22C55E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col justify-center space-y-3 lg:col-span-5">
              <ResultSummaryCard item={raceResults.left} colorClass="border-accent/50" />
              <ResultSummaryCard item={raceResults.right} colorClass="border-status-sorted/50" />
            </div>
          </div>

          <p className="mt-4 flex items-start gap-1.5 border-t border-line pt-3 text-[11px] leading-relaxed text-zinc-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span>
              Actual wall-clock execution time depends on browser engine, CPU load, and device.
              Operation counts (comparisons, swaps/writes, and array accesses) provide a fair,
              hardware-independent comparison on identical input data.
            </span>
          </p>
        </section>
      )}
    </div>
  );
}

function RaceStatsRow({ state, mutationType }) {
  const isWriteBased = mutationType === 'writes';
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-lg border border-line bg-card px-3 py-2">
        <div className="text-[10px] uppercase tracking-wider text-text-secondary">Comparisons</div>
        <div className="font-mono text-sm font-semibold text-status-compare">
          {state.metrics.comparisons.toLocaleString()}
        </div>
      </div>
      <div className="rounded-lg border border-line bg-card px-3 py-2">
        <div className="text-[10px] uppercase tracking-wider text-text-secondary">
          {isWriteBased ? 'Writes' : 'Swaps'}
        </div>
        <div className="font-mono text-sm font-semibold text-status-swap">
          {(isWriteBased ? state.metrics.writes : state.metrics.swaps).toLocaleString()}
        </div>
      </div>
      <div className="rounded-lg border border-line bg-card px-3 py-2">
        <div className="text-[10px] uppercase tracking-wider text-text-secondary">Accesses</div>
        <div className="font-mono text-sm font-semibold text-accent-light">
          {state.metrics.arrayAccesses.toLocaleString()}
        </div>
      </div>
    </div>
  );
}

function ResultSummaryCard({ item, colorClass }) {
  return (
    <div className={`rounded-lg border bg-surface/60 px-3.5 py-2.5 ${colorClass}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-text-primary">{item.name}</span>
        <span className="font-mono text-xs text-accent-light">
          {item.steps.toLocaleString()} ops
        </span>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[11px] text-text-secondary">
        <span>cmp: {item.metrics?.comparisons ?? 0}</span>
        <span>
          swp/wrt: {(item.metrics?.swaps ?? 0) + (item.metrics?.writes ?? 0)}
        </span>
        <span>js: {item.executionMs.toFixed(2)} ms</span>
      </div>
    </div>
  );
}
