import { Clock, GitCompareArrows, Repeat2, Database, Cpu, CheckCircle2 } from 'lucide-react';

function formatElapsed(ms) {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function StatisticsPanel({ metrics, elapsedMs, algorithmName, status, mutationType }) {
  const isWriteBased = mutationType === 'writes';
  const primaryMutationLabel = isWriteBased ? 'Writes' : 'Swaps';
  const primaryMutationValue = isWriteBased ? metrics.writes : metrics.swaps;

  const statusDisplay = {
    idle: { text: 'Ready', className: 'text-text-secondary' },
    running: { text: 'Running', className: 'text-accent-light' },
    paused: { text: 'Paused', className: 'text-status-compare' },
    completed: { text: 'Completed', className: 'text-status-sorted' },
  }[status] || { text: 'Ready', className: 'text-text-secondary' };

  const cards = [
    {
      label: 'Comparisons',
      value: metrics.comparisons.toLocaleString(),
      icon: GitCompareArrows,
      accentClass: 'text-status-compare',
    },
    {
      label: primaryMutationLabel,
      value: primaryMutationValue.toLocaleString(),
      sublabel: isWriteBased ? 'direct writes (0 swaps)' : 'element exchanges',
      icon: Repeat2,
      accentClass: 'text-status-swap',
    },
    {
      label: 'Array Accesses',
      value: metrics.arrayAccesses.toLocaleString(),
      icon: Database,
      accentClass: 'text-accent-light',
    },
    {
      label: 'Elapsed Time',
      value: formatElapsed(elapsedMs),
      icon: Clock,
      accentClass: 'text-text-primary',
    },
    {
      label: 'Algorithm',
      value: algorithmName,
      icon: Cpu,
      accentClass: 'text-accent-light',
      compactText: true,
    },
    {
      label: 'Status',
      value: statusDisplay.text,
      icon: CheckCircle2,
      accentClass: statusDisplay.className,
      compactText: true,
    },
  ];

  return (
    <section aria-label="Live statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-xl border bg-card px-3.5 py-3 transition-colors ${
              card.label === 'Status' && status === 'completed'
                ? 'border-status-sorted/50 bg-status-sorted/5'
                : 'border-line'
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-secondary">
                {card.label}
              </span>
              <Icon className={`h-3.5 w-3.5 shrink-0 ${card.accentClass}`} />
            </div>
            <div
              className={`font-mono font-semibold leading-tight truncate ${
                card.compactText ? 'text-sm sm:text-base' : 'text-lg sm:text-xl'
              } ${card.accentClass}`}
            >
              {card.value}
            </div>
            {card.sublabel && (
              <div className="mt-0.5 text-[10px] text-zinc-500 truncate">{card.sublabel}</div>
            )}
          </div>
        );
      })}
    </section>
  );
}
