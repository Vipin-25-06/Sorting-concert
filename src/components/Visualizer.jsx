import { useMemo } from 'react';
import { Bar } from './Bar.jsx';

export function Visualizer({
  array,
  activeIndices = [],
  activeType = null,
  pivotIndex = null,
  minIndex = null,
  activeRange = null,
  sortedIndices = new Set(),
  compact = false,
  transitionMs = 90,
  title = null,
  badge = null,
  algorithmName = null,
  completed = false,
}) {
  const { minVal, maxVal, hasNegative, zeroLinePercent, scaleSpan } = useMemo(() => {
    if (array.length === 0) {
      return { minVal: 0, maxVal: 1, hasNegative: false, zeroLinePercent: 100, scaleSpan: 1 };
    }

    let min = array[0];
    let max = array[0];
    for (let i = 1; i < array.length; i++) {
      if (array[i] < min) min = array[i];
      if (array[i] > max) max = array[i];
    }

    const negativePresent = min < 0;
    if (negativePresent) {
      const upper = Math.max(0, max);
      const lower = Math.min(0, min);
      const totalSpan = Math.max(1, upper - lower);
      const zeroLine = (upper / totalSpan) * 100;
      return {
        minVal: min,
        maxVal: max,
        hasNegative: true,
        zeroLinePercent: Math.max(8, Math.min(92, zeroLine)),
        scaleSpan: totalSpan,
      };
    }

    return {
      minVal: min,
      maxVal: max,
      hasNegative: false,
      zeroLinePercent: 100,
      scaleSpan: Math.max(1, max),
    };
  }, [array]);

  const activeSet = useMemo(() => new Set(activeIndices), [activeIndices]);
  const showValue = !compact ? array.length <= 28 : array.length <= 16;
  const barGapClass =
    array.length > 70 ? 'px-[0.5px]' : array.length > 40 ? 'px-[1px]' : 'px-[2px]';
  const clampedTransition = Math.max(20, Math.min(180, Math.round(transitionMs * 0.85)));

  const resolveBarState = (idx) => {
    if (completed || sortedIndices.has(idx)) {
      if (activeSet.has(idx) && (activeType === 'swap' || activeType === 'write')) {
        return activeType;
      }
      return 'sorted';
    }
    if (activeSet.has(idx)) {
      if (activeType === 'swap') return 'swap';
      if (activeType === 'write') return 'write';
      if (activeType === 'compare') return 'compare';
      if (activeType === 'pivot') return 'pivot';
    }
    if (pivotIndex === idx) return 'pivot';
    if (minIndex === idx && activeType === 'compare') return 'min';
    if (activeRange && (idx < activeRange[0] || idx > activeRange[1])) {
      return 'inactive';
    }
    return 'default';
  };

  const getHeightPercent = (value) => {
    if (hasNegative) {
      const ratio = Math.abs(value) / scaleSpan;
      // Leave small breathing room for value labels when shown
      return ratio * (showValue ? 82 : 94);
    }

    if (maxVal === 0) return 10;
    const ratio = value / maxVal;
    return ratio * (showValue ? 86 : 96);
  };

  return (
    <section
      className="flex flex-col rounded-xl border border-line bg-card overflow-hidden"
      aria-label={title || 'Sorting array visualization'}
    >
      {/* Top Bar / Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/50 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold tracking-wide text-text-primary truncate">
            {title || (algorithmName ? `${algorithmName} Stage` : 'Array Stage')}
          </span>
          <span className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-text-secondary">
            {array.length} bars
          </span>
          {hasNegative && (
            <span className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent-light">
              Zero baseline
            </span>
          )}
          {badge}
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
            <LegendItem colorClass="bg-accent" label="Unsorted" />
            <LegendItem colorClass="bg-status-compare" label="Comparing" />
            <LegendItem colorClass="bg-status-swap" label="Swap / Write" />
            <LegendItem colorClass="bg-accent-light ring-1 ring-text-primary/70" label="Pivot" />
            <LegendItem colorClass="bg-status-sorted" label="Sorted" />
          </div>
        )}
      </div>

      {/* Bar Canvas */}
      <div
        className={`relative flex w-full items-end px-3 sm:px-5 ${
          compact ? 'h-56 py-4' : 'h-[300px] sm:h-[360px] lg:h-[400px] pt-7 pb-4'
        }`}
      >
        {/* Subtle horizontal reference grid lines */}
        {!hasNegative && (
          <div className="pointer-events-none absolute inset-x-4 inset-y-6 flex flex-col justify-between">
            <div className="border-t border-dashed border-line/60" />
            <div className="border-t border-dashed border-line/40" />
            <div className="border-t border-dashed border-line/40" />
          </div>
        )}

        {/* Zero baseline when negative values exist */}
        {hasNegative && (
          <div
            style={{ top: `${zeroLinePercent}%` }}
            className="pointer-events-none absolute inset-x-3 border-t border-zinc-500/70"
          >
            <span className="absolute -top-2.5 left-0 rounded bg-canvas px-1 font-mono text-[9px] text-zinc-400">
              0
            </span>
          </div>
        )}

        {array.length === 0 ? (
          <div className="flex h-full w-full items-center justify-center text-sm text-text-secondary">
            No elements to display. Generate a random array or enter custom values.
          </div>
        ) : (
          <div className="relative z-10 flex h-full w-full items-end">
            {array.map((value, idx) => (
              <Bar
                key={idx}
                index={idx}
                value={value}
                barState={resolveBarState(idx)}
                heightPercent={getHeightPercent(value)}
                isNegativeMode={hasNegative}
                isNegative={value < 0}
                zeroLinePercent={zeroLinePercent}
                showValue={showValue}
                barGapClass={barGapClass}
                transitionMs={clampedTransition}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer range summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/50 px-4 py-2 font-mono text-[11px] text-text-secondary">
        <span>
          min: <strong className="text-text-primary">{minVal}</strong> · max:{' '}
          <strong className="text-text-primary">{maxVal}</strong>
        </span>
        {activeRange ? (
          <span className="text-accent-light">
            Active range: [{activeRange[0]}..{activeRange[1]}]
          </span>
        ) : (
          <span>{completed ? 'All elements sorted' : 'Ready for playback'}</span>
        )}
      </div>
    </section>
  );
}

function LegendItem({ colorClass, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-[2px] ${colorClass}`} />
      <span>{label}</span>
    </span>
  );
}
