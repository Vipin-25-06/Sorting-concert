import { ChevronLeft, ChevronRight, FastForward, Footprints } from 'lucide-react';

export function StepControls({
  playback,
  totalSteps,
  status,
  onPrevStep,
  onNextStep,
  onPlayAll,
}) {
  const isRunning = status === 'running';
  const canPrev = playback.stepIndex >= 0 && !isRunning;
  const canNext = !playback.completed && !isRunning;
  const displayStep = playback.stepIndex + 1;

  const currentStep = playback.currentStep;
  const operationTypeLabel = currentStep ? currentStep.type.toUpperCase() : 'READY';

  const typeBadgeClass =
    currentStep?.type === 'compare'
      ? 'border-status-compare/50 bg-status-compare/15 text-status-compare'
      : currentStep?.type === 'swap' || currentStep?.type === 'write'
        ? 'border-status-swap/50 bg-status-swap/15 text-status-swap'
        : currentStep?.type === 'markSorted' || currentStep?.type === 'complete'
          ? 'border-status-sorted/50 bg-status-sorted/15 text-status-sorted'
          : currentStep?.type === 'pivot'
            ? 'border-accent-light/50 bg-accent/20 text-accent-light'
            : 'border-line bg-surface text-text-secondary';

  const comparisonSummary =
    currentStep?.type === 'compare' && currentStep.indices?.length >= 2
      ? `idx ${currentStep.indices[0]} (${currentStep.values?.[0] ?? playback.array[currentStep.indices[0]]}) vs idx ${currentStep.indices[1]} (${currentStep.values?.[1] ?? playback.array[currentStep.indices[1]]})`
      : currentStep?.type === 'swap' && currentStep.indices?.length >= 2
        ? `idx ${currentStep.indices[0]} ↔ idx ${currentStep.indices[1]}`
        : currentStep?.type === 'write' && currentStep.indices?.length >= 1
          ? `idx ${currentStep.indices[0]} ← ${currentStep.newValue}`
          : currentStep?.type === 'pivot'
            ? `pivot idx ${currentStep.pivotIndex}`
            : '—';

  return (
    <section
      aria-label="Step-by-step execution"
      className="rounded-xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Footprints className="h-4 w-4 text-accent-light" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Step-by-Step Mode
          </h2>
          <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${typeBadgeClass}`}>
            {operationTypeLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-text-secondary">
            Step{' '}
            <strong className="text-text-primary">{displayStep}</strong>
            {totalSteps > 0 ? ` / ${totalSteps}` : ''}
          </span>
        </div>
      </div>

      {/* Operation explanation box */}
      <div className="mb-4 rounded-lg border border-line bg-surface/70 px-3.5 py-3">
        <p className="text-sm leading-relaxed text-text-primary" aria-live="polite">
          {playback.message}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line/70 pt-2 font-mono text-[11px] text-text-secondary">
          <span>
            Operation: <strong className="text-text-primary">{comparisonSummary}</strong>
          </span>
          {currentStep?.indices?.length > 0 && (
            <span>
              Indices: <strong className="text-accent-light">[{currentStep.indices.join(', ')}]</strong>
            </span>
          )}
          {playback.pivotIndex !== null && (
            <span>
              Pivot idx: <strong className="text-accent-light">{playback.pivotIndex}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Step transport buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={!canPrev}
            title="Step backward (Left Arrow)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:border-zinc-600 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous Step
          </button>

          <button
            type="button"
            onClick={onNextStep}
            disabled={!canNext}
            title="Step forward (Right Arrow)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-accent/60 bg-accent/15 px-3 py-2 text-xs font-semibold text-accent-light transition-colors hover:bg-accent/25 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Next Step
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onPlayAll}
            disabled={isRunning}
            title="Animate remaining operations automatically"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-text-primary transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light"
          >
            <FastForward className="h-3.5 w-3.5" />
            {playback.completed ? 'Replay All' : 'Play All'}
          </button>
        </div>

        <span className="hidden text-[11px] text-zinc-500 sm:inline">
          Shortcuts: <kbd className="rounded border border-line bg-surface px-1 py-0.5 font-mono text-[10px]">Space</kbd> play/pause ·{' '}
          <kbd className="rounded border border-line bg-surface px-1 py-0.5 font-mono text-[10px]">←</kbd>{' '}
          <kbd className="rounded border border-line bg-surface px-1 py-0.5 font-mono text-[10px]">→</kbd> step
        </span>
      </div>
    </section>
  );
}
