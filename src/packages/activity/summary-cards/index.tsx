'use client';

import { useAppDispatch, useAppSelector } from '@/store';
import { ActivityBuilderActions, type ActivitySummaryWindow } from '@/store/builders/activityBuilder';
import { fetchActivitySummaryThunk } from '@/store/thunks/activity';
import { formatDuration, SLOW_MS, VERY_SLOW_MS } from '@/utils/activity';
import { KIND_LABELS } from '../kind-labels';

const toneFor = (ms: number): string =>
  ms >= VERY_SLOW_MS ? styles.red : ms >= SLOW_MS ? styles.amber : styles.green;

/** Typical (p50) and slowest-5% (p95) time per operation kind, plus freeze totals. */
export const SummaryCards = () => {
  const dispatch = useAppDispatch();
  const summary = useAppSelector((state) => state.serverActivity.summary);
  const summaryWindow = useAppSelector((state) => state.activityBuilder.summaryWindow);

  const setWindow = (value: ActivitySummaryWindow): void => {
    dispatch(ActivityBuilderActions.setSummaryWindow(value));
    void dispatch(fetchActivitySummaryThunk());
  };

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>How long things take</h2>
          <p className={styles.subtitle}>Typical = half of runs are faster · Slowest 5% = p95</p>
        </div>
        <div className={styles.toggle}>
          {(['hour', 'day'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setWindow(value)}
              className={summaryWindow === value ? styles.toggleActive : styles.toggleButton}
            >
              Last {value}
            </button>
          ))}
        </div>
      </div>

      {!summary || summary.kinds.length === 0 ? (
        <p className={styles.empty}>No finished operations in this window yet.</p>
      ) : (
        <>
          <div className={styles.grid}>
            {summary.kinds.map((kind) => (
              <div key={kind.kind} className={styles.card}>
                <p className={styles.cardLabel}>{KIND_LABELS[kind.kind]}</p>
                <p className={styles.cardValue}>
                  <span className={toneFor(kind.p50Ms)}>{formatDuration(kind.p50Ms)}</span>
                  <span className={styles.cardMuted}> typical</span>
                </p>
                <p className={styles.cardLine}>
                  <span className={toneFor(kind.p95Ms)}>{formatDuration(kind.p95Ms)}</span> slowest 5% ·{' '}
                  {kind.count} run{kind.count === 1 ? '' : 's'}
                  {kind.failures > 0 ? <span className={styles.red}> · {kind.failures} failed</span> : null}
                </p>
              </div>
            ))}
          </div>
          <p className={styles.freezeLine}>
            Hub frozen {summary.freezeCount} time{summary.freezeCount === 1 ? '' : 's'} ·{' '}
            {formatDuration(summary.freezeTotalMs)} total · longest {formatDuration(summary.longestFreezeMs)}
          </p>
        </>
      )}
    </section>
  );
};

const styles = {
  panel: `
    bg-white rounded border border-gray-300
  `,
  header: `
    flex flex-wrap items-start justify-between gap-3 border-b border-gray-300 bg-gray-50 px-4 py-3
  `,
  title: `
    text-sm font-semibold text-gray-900
  `,
  subtitle: `
    mt-0.5 text-xs text-gray-500
  `,
  toggle: `
    flex gap-1
  `,
  toggleButton: `
    cursor-pointer rounded border border-gray-300 bg-white px-2 py-1 text-[11px] text-gray-700 hover:bg-gray-50
  `,
  toggleActive: `
    cursor-pointer rounded border border-blue-600 bg-blue-600 px-2 py-1 text-[11px] text-white
  `,
  empty: `
    px-4 py-6 text-center text-xs text-gray-500
  `,
  grid: `
    grid grid-cols-2 gap-2 p-3 md:grid-cols-3 xl:grid-cols-5
  `,
  card: `
    rounded border border-gray-200 px-3 py-2
  `,
  cardLabel: `
    text-[10px] font-semibold uppercase tracking-wide text-gray-500
  `,
  cardValue: `
    mt-1 text-base font-semibold tabular-nums
  `,
  cardMuted: `
    text-xs font-normal text-gray-500
  `,
  cardLine: `
    mt-0.5 text-[11px] text-gray-600 tabular-nums
  `,
  freezeLine: `
    border-t border-gray-200 px-4 py-2 text-[11px] text-gray-600
  `,
  green: `text-emerald-700`,
  amber: `text-amber-600`,
  red: `text-red-600`,
};
