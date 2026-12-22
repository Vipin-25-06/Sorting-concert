import { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  Dices,
  AlertCircle,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { ALGORITHM_LIST } from '../utils/complexityData.js';
import { MIN_ARRAY_SIZE, MAX_ARRAY_SIZE, parseCustomArray } from '../utils/validateArray.js';

export function ControlPanel({
  algorithmId,
  onAlgorithmChange,
  arraySize,
  onArraySizeChange,
  speed,
  onSpeedChange,
  status,
  onStart,
  onPause,
  onReset,
  onGenerate,
  onShuffle,
  onApplyCustomArray,
}) {
  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState('');
  const [customApplied, setCustomApplied] = useState(false);

  const isRunning = status === 'running';
  const isPaused = status === 'paused';

  const handleApplyCustom = (event) => {
    event.preventDefault();
    const result = parseCustomArray(customInput);
    if (!result.valid) {
      setCustomError(result.error);
      setCustomApplied(false);
      return;
    }

    setCustomError('');
    setCustomApplied(true);
    onApplyCustomArray(result.values);
    setTimeout(() => setCustomApplied(false), 1800);
  };

  return (
    <section
      aria-label="Sorting controls"
      className="rounded-xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-accent-light" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Control Panel
          </h2>
        </div>

        {/* Primary transport buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {!isRunning ? (
            <button
              type="button"
              onClick={onStart}
              title={isPaused ? 'Resume sorting (Space)' : 'Start sorting (Space)'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-text-primary transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isPaused ? 'Resume' : status === 'completed' ? 'Replay' : 'Start'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              title="Pause sorting (Space)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-status-compare/50 bg-status-compare/15 px-4 py-2 text-xs font-semibold text-status-compare transition-colors hover:bg-status-compare/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-compare"
            >
              <Pause className="h-3.5 w-3.5 fill-current" />
              Pause
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            title="Reset array to its unsorted initial state"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:border-zinc-600 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={onShuffle}
            disabled={isRunning}
            title="Shuffle current elements"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:border-zinc-600 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isRunning}
            title="Generate a fresh random array"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:border-zinc-600 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Dices className="h-3.5 w-3.5" />
            Generate
          </button>
        </div>
      </div>

      {/* Algorithm Selector, Sliders, and Custom Input */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Algorithm selector */}
        <div className="md:col-span-3">
          <label
            htmlFor="algorithm-select"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Algorithm
          </label>
          <select
            id="algorithm-select"
            value={algorithmId}
            onChange={(e) => onAlgorithmChange(e.target.value)}
            disabled={isRunning}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text-primary outline-none transition-colors hover:border-zinc-600 focus:border-accent focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ALGORITHM_LIST.map((algo) => (
              <option key={algo.id} value={algo.id}>
                {algo.name} ({algo.complexity.average})
              </option>
            ))}
          </select>
        </div>

        {/* Array size slider */}
        <div className="md:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="array-size" className="text-xs font-medium text-text-secondary">
              Array Size
            </label>
            <span className="font-mono text-xs font-semibold text-accent-light">{arraySize}</span>
          </div>
          <div className="flex h-[38px] items-center">
            <input
              id="array-size"
              type="range"
              min={MIN_ARRAY_SIZE + 3}
              max={MAX_ARRAY_SIZE}
              value={arraySize}
              disabled={isRunning}
              onChange={(e) => onArraySizeChange(Number(e.target.value))}
              className="studio-slider w-full"
            />
          </div>
        </div>

        {/* Speed slider */}
        <div className="md:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="animation-speed" className="text-xs font-medium text-text-secondary">
              Speed
            </label>
            <span className="font-mono text-xs font-semibold text-accent-light">{speed}%</span>
          </div>
          <div className="flex h-[38px] items-center">
            <input
              id="animation-speed"
              type="range"
              min={1}
              max={100}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="studio-slider w-full"
            />
          </div>
        </div>

        {/* Custom array input */}
        <div className="md:col-span-5">
          <label
            htmlFor="custom-array-input"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Custom Array <span className="text-zinc-500">(comma-separated integers)</span>
          </label>
          <form onSubmit={handleApplyCustom} className="flex gap-2">
            <input
              id="custom-array-input"
              type="text"
              value={customInput}
              disabled={isRunning}
              onChange={(e) => {
                setCustomInput(e.target.value);
                if (customError) setCustomError('');
              }}
              placeholder="e.g. 42, -8, 17, 91, 25, 0, 12"
              className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-text-primary placeholder:text-zinc-600 outline-none transition-colors hover:border-zinc-600 focus:border-accent focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isRunning}
              className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-accent/50 bg-accent/15 px-3 py-2 text-xs font-medium text-accent-light transition-colors hover:bg-accent/25 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {customApplied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-status-sorted" />
                  Applied
                </>
              ) : (
                'Apply'
              )}
            </button>
          </form>
          {customError && (
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-status-swap" role="alert">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{customError}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
