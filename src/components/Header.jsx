import { Volume2, VolumeX, Activity, Swords, BarChart3 } from 'lucide-react';

const STATUS_META = {
  idle: { label: 'Ready', dotClass: 'bg-zinc-400', textClass: 'text-text-secondary' },
  running: { label: 'Sorting', dotClass: 'bg-accent-light animate-pulse', textClass: 'text-accent-light' },
  paused: { label: 'Paused', dotClass: 'bg-status-compare', textClass: 'text-status-compare' },
  completed: { label: 'Completed', dotClass: 'bg-status-sorted', textClass: 'text-status-sorted' },
};

export function Header({ status, soundEnabled, onToggleSound, activeView, onChangeView }) {
  const meta = STATUS_META[status] || STATUS_META.idle;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          {/* Custom minimal waveform-bar logo */}
          <div className="flex h-9 w-9 shrink-0 items-end justify-center gap-[3px] rounded-lg border border-line bg-card p-2">
            <span className="w-[3px] h-2 rounded-t bg-accent/70" />
            <span className="w-[3px] h-4 rounded-t bg-accent-light" />
            <span className="w-[3px] h-3 rounded-t bg-accent" />
            <span className="w-[3px] h-5 rounded-t bg-text-primary" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-text-primary sm:text-base">
                Sorting Concert
              </span>
              <span className="hidden rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent-light sm:inline-block">
                v1.0
              </span>
            </div>
            <p className="truncate text-xs text-text-secondary">
              Explore algorithms. Watch them perform. Hear every move.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* View Switcher */}
          <nav
            aria-label="Workspace mode"
            className="hidden items-center rounded-lg border border-line bg-card p-0.5 sm:flex"
          >
            <button
              type="button"
              onClick={() => onChangeView('visualizer')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeView === 'visualizer'
                  ? 'bg-accent text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Visualizer
            </button>
            <button
              type="button"
              onClick={() => onChangeView('race')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeView === 'race'
                  ? 'bg-accent text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Algorithm Race
            </button>
          </nav>

          {/* Status Indicator */}
          <div
            className="hidden items-center gap-2 rounded-lg border border-line bg-card px-2.5 py-1.5 md:flex"
            aria-live="polite"
          >
            <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
            <span className={`text-xs font-medium ${meta.textClass}`}>{meta.label}</span>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            title={soundEnabled ? 'Sound is ON (click to mute)' : 'Sound is OFF (click to enable Web Audio)'}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              soundEnabled
                ? 'border-accent/60 bg-accent/15 text-accent-light hover:bg-accent/25'
                : 'border-line bg-card text-text-secondary hover:border-zinc-600 hover:text-text-primary'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          {/* Compact mobile status icon */}
          <div className="flex items-center md:hidden" title={`Status: ${meta.label}`}>
            <Activity className={`h-4 w-4 ${meta.textClass}`} />
          </div>
        </div>
      </div>

      {/* Mobile view switcher */}
      <div className="flex border-t border-line bg-card/60 px-4 py-1.5 sm:hidden">
        <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-surface p-0.5">
          <button
            type="button"
            onClick={() => onChangeView('visualizer')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
              activeView === 'visualizer'
                ? 'bg-accent text-text-primary'
                : 'text-text-secondary'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Visualizer
          </button>
          <button
            type="button"
            onClick={() => onChangeView('race')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
              activeView === 'race'
                ? 'bg-accent text-text-primary'
                : 'text-text-secondary'
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            Race Mode
          </button>
        </div>
      </div>
    </header>
  );
}
