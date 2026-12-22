import { motion } from 'framer-motion';
import { Award, Info } from 'lucide-react';
import {
  BarChart,
  Bar as RechartsBar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { ALGORITHM_MAP } from '../utils/complexityData.js';

export function PerformanceSummary({ summary }) {
  if (!summary) return null;

  const algo = ALGORITHM_MAP[summary.algorithmId];
  const isWriteBased = algo?.mutationType === 'writes';

  const chartData = [
    { name: 'Comparisons', value: summary.comparisons, color: '#EAB308' },
    {
      name: isWriteBased ? 'Writes' : 'Swaps',
      value: isWriteBased ? summary.writes : summary.swaps,
      color: '#EF4444',
    },
    { name: 'Accesses', value: summary.arrayAccesses, color: '#A78BFA' },
  ];

  const durationText =
    summary.animatedDurationMs >= 1000
      ? `${(summary.animatedDurationMs / 1000).toFixed(2)} s`
      : `${Math.round(summary.animatedDurationMs)} ms`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="Sorting performance summary"
      className="rounded-xl border border-status-sorted/40 bg-card p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-status-sorted" />
          <h2 className="text-sm font-semibold text-text-primary">
            Performance Summary — {algo?.name}
          </h2>
          <span className="rounded border border-status-sorted/40 bg-status-sorted/10 px-2 py-0.5 text-[11px] font-medium text-status-sorted">
            Sorted {summary.arraySize} items
          </span>
        </div>

        <span className="font-mono text-xs text-text-secondary">
          {summary.totalSteps.toLocaleString()} recorded operations
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
          <MetricTile label="Comparisons" value={summary.comparisons.toLocaleString()} />
          <MetricTile
            label={isWriteBased ? 'Writes' : 'Swaps'}
            value={(isWriteBased ? summary.writes : summary.swaps).toLocaleString()}
          />
          <MetricTile label="Array Accesses" value={summary.arrayAccesses.toLocaleString()} />
          <MetricTile label="Array Size" value={summary.arraySize} />
          <MetricTile label="Playback Time" value={durationText} />
          <MetricTile
            label="JS Run Time"
            value={`${summary.computeTimeMs.toFixed(2)} ms`}
          />
        </div>

        <div className="h-44 lg:col-span-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 10 }}>
              <XAxis type="number" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#A1A1AA"
                fontSize={11}
                width={85}
                tickLine={false}
                axisLine={false}
              />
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
              <RechartsBar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </RechartsBar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-1.5 border-t border-line pt-3 text-[11px] text-zinc-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
        <span>
          Every metric reflects real operations emitted by {algo?.name}. JS run time varies by
          browser and device — comparisons, {isWriteBased ? 'writes' : 'swaps'}, and array accesses
          are exact algorithmic counts.
        </span>
      </p>
    </motion.section>
  );
}

function MetricTile({ label, value }) {
  return (
    <div className="rounded-lg border border-line bg-surface/60 px-3 py-2.5">
      <div className="text-[11px] uppercase tracking-wider text-text-secondary">{label}</div>
      <div className="mt-1 font-mono text-base font-semibold text-text-primary">{value}</div>
    </div>
  );
}
