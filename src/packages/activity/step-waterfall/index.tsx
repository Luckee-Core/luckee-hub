'use client';

import type { ActivityOperation } from '@/model';
import { formatDuration } from '@/utils/activity';

type StepWaterfallProps = {
  op: ActivityOperation;
  totalMs: number;
};

const MAX_BARS = 60;

/**
 * Where an operation's time went: totals per step name (all steps), then a waterfall of the first steps.
 * Red = blocking (the hub answered nothing else while it ran).
 */
export const StepWaterfall = ({ op, totalMs }: StepWaterfallProps) => {
  if (op.stepCount === 0) {
    return <p className={styles.empty}>No timed steps: this operation did no shell or network work.</p>;
  }
  const span = Math.max(totalMs, 1);
  const bars = op.steps.slice(0, MAX_BARS);

  return (
    <div className={styles.wrapper}>
      <p className={styles.sectionTitle}>Time by step ({op.stepCount} steps)</p>
      <table className={styles.table}>
        <tbody>
          {op.stepSummary.slice(0, 8).map((entry) => (
            <tr key={`${entry.name}-${entry.blocking}`}>
              <td className={styles.nameCell}>
                <span className={entry.blocking ? styles.blockingTag : styles.asyncTag}>
                  {entry.blocking ? 'blocking' : 'async'}
                </span>
                {entry.name}
              </td>
              <td className={styles.numCell}>×{entry.count}</td>
              <td className={styles.numCell}>{formatDuration(entry.totalMs)}</td>
              <td className={styles.numCellMuted}>longest {formatDuration(entry.maxMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className={styles.sectionTitle}>
        Timeline{op.steps.length > MAX_BARS || op.stepCount > op.steps.length ? ` (first ${bars.length} steps)` : ''}
      </p>
      <div className={styles.bars}>
        {bars.map((step, index) => {
          const left = (step.startOffsetMs / span) * 100;
          const width = Math.max(0.4, (step.durationMs / span) * 100);
          return (
            <div key={`${step.name}-${index}`} className={styles.barRow}>
              <span className={styles.barLabel} title={step.detail}>
                {step.name}
                {step.detail ? <span className={styles.barDetail}> {step.detail}</span> : null}
              </span>
              <span className={styles.barTrack}>
                <span
                  className={step.blocking ? styles.barBlocking : step.kind === 'phase' ? styles.barPhase : styles.bar}
                  style={{ left: `${Math.min(left, 99.6)}%`, width: `${Math.min(width, 100 - Math.min(left, 99.6))}%` }}
                />
              </span>
              <span className={styles.barDuration}>{formatDuration(step.durationMs)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  wrapper: `
    space-y-2
  `,
  empty: `
    text-xs text-gray-500
  `,
  sectionTitle: `
    text-[10px] font-semibold uppercase tracking-wide text-gray-500
  `,
  table: `
    w-full max-w-2xl text-xs
  `,
  nameCell: `
    py-0.5 pr-3 font-mono text-[11px] text-gray-800
  `,
  numCell: `
    py-0.5 pr-3 text-right tabular-nums text-gray-800
  `,
  numCellMuted: `
    py-0.5 text-right tabular-nums text-gray-500
  `,
  blockingTag: `
    mr-2 rounded bg-red-100 px-1 py-px font-sans text-[10px] font-medium text-red-700
  `,
  asyncTag: `
    mr-2 rounded bg-gray-100 px-1 py-px font-sans text-[10px] font-medium text-gray-600
  `,
  bars: `
    space-y-0.5
  `,
  barRow: `
    grid grid-cols-[14rem_1fr_4rem] items-center gap-2
  `,
  barLabel: `
    truncate font-mono text-[11px] text-gray-700
  `,
  barDetail: `
    text-gray-400
  `,
  barTrack: `
    relative h-2.5 rounded-sm bg-gray-100
  `,
  bar: `
    absolute top-0 h-full rounded-sm bg-blue-500
  `,
  barPhase: `
    absolute top-0 h-full rounded-sm bg-indigo-400
  `,
  barBlocking: `
    absolute top-0 h-full rounded-sm bg-red-500
  `,
  barDuration: `
    text-right text-[11px] tabular-nums text-gray-600
  `,
};
