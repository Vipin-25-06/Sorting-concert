import { BookOpen, Check, X } from 'lucide-react';

export function AlgorithmInfo({ algorithm }) {
  if (!algorithm) return null;

  return (
    <section
      aria-label={`Information about ${algorithm.name}`}
      className="rounded-xl border border-line bg-card p-5"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-accent-light" />
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Algorithm Reference
            </span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-text-primary">
            {algorithm.name}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-text-secondary">
            {algorithm.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-text-secondary">
            {algorithm.category}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
              algorithm.stable
                ? 'border-status-sorted/40 bg-status-sorted/10 text-status-sorted'
                : 'border-line bg-surface text-zinc-400'
            }`}
          >
            {algorithm.stable ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            {algorithm.stable ? 'Stable' : 'Unstable'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
              algorithm.inPlace
                ? 'border-accent/40 bg-accent/15 text-accent-light'
                : 'border-line bg-surface text-zinc-400'
            }`}
          >
            {algorithm.inPlace ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            {algorithm.inPlace ? 'In-place' : 'Extra space'}
          </span>
        </div>
      </div>

      {/* Complexity Grid */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ComplexityCard label="Best Case" value={algorithm.complexity.best} tone="good" />
        <ComplexityCard label="Average Case" value={algorithm.complexity.average} tone="accent" />
        <ComplexityCard label="Worst Case" value={algorithm.complexity.worst} tone="warn" />
        <ComplexityCard label="Space" value={algorithm.complexity.space} tone="neutral" />
      </div>

      {/* How it works + Beginner note */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-text-secondary">
            How It Works
          </h3>
          <ol className="space-y-2">
            {algorithm.howItWorks.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-text-primary/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/15 font-mono text-[11px] font-semibold text-accent-light">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-accent/25 bg-accent/5 p-4">
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-accent-light">
            Quick Intuition
          </h3>
          <p className="text-sm leading-relaxed text-text-secondary">{algorithm.beginnerNote}</p>
        </div>
      </div>
    </section>
  );
}

function ComplexityCard({ label, value, tone }) {
  const toneClass =
    tone === 'good'
      ? 'text-status-sorted'
      : tone === 'accent'
        ? 'text-accent-light'
        : tone === 'warn'
          ? 'text-status-compare'
          : 'text-text-primary';

  return (
    <div className="rounded-lg border border-line bg-surface/60 px-3.5 py-2.5">
      <div className="text-[11px] font-medium uppercase tracking-wider text-text-secondary">
        {label}
      </div>
      <div className={`mt-1 font-mono text-base font-semibold ${toneClass}`}>{value}</div>
    </div>
  );
}
