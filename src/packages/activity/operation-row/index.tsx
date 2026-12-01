'use client';

import { Fragment } from 'react';
import { listTableStyles } from '@/components/list-table-styles';
import { useAppDispatch, useAppSelector } from '@/store';
import { ActivityBuilderActions } from '@/store/builders/activityBuilder';
import { formatDuration, rowDurationMs, SLOW_MS, VERY_SLOW_MS, type FeedRow } from '@/utils/activity';
import { KIND_LABELS, TRIGGER_LABELS } from '../kind-labels';
import { StepWaterfall } from '../step-waterfall';

type OperationRowProps = {
  row: FeedRow;
  nowMs: number;
};

const STATUS_LABELS: Record<FeedRow['status'], string> = {
  running: 'Running',
  waiting: 'Waiting for hub',
  ok: 'OK',
  failed: 'Failed',
};

/** One feed row; click to expand the step breakdown. */
export const OperationRow = ({ row, nowMs }: OperationRowProps) => {
  const dispatch = useAppDispatch();
  const expanded = useAppSelector((state) => state.activityBuilder.expandedRowId === row.id);
  const durationMs = rowDurationMs(row, nowMs);
  const durationTone =
    durationMs >= VERY_SLOW_MS ? styles.red : durationMs >= SLOW_MS ? styles.amber : styles.green;
  const statusTone =
    row.status === 'failed'
      ? styles.statusFailed
      : row.status === 'waiting'
        ? styles.statusWaiting
        : row.status === 'running'
          ? styles.statusRunning
          : styles.statusOk;
  const op = row.op;

  return (
    <Fragment>
      <tr className={listTableStyles.row} onClick={() => dispatch(ActivityBuilderActions.toggleExpandedRow(row.id))}>
        <td className={`${listTableStyles.cell} ${listTableStyles.cellEmphasis}`}>
          {row.label}
          {row.source === 'action' ? <span className={styles.tag}>click → UI updated</span> : null}
        </td>
        <td className={listTableStyles.cell}>{KIND_LABELS[row.kind]}</td>
        <td className={listTableStyles.cell}>{TRIGGER_LABELS[row.trigger]}</td>
        <td className={`${listTableStyles.cell} ${styles.mono}`}>{new Date(row.startedAtMs).toLocaleTimeString()}</td>
        <td className={`${listTableStyles.cell} ${styles.mono} ${durationTone}`}>
          {formatDuration(durationMs)}
          {row.endedAtMs === null ? '…' : ''}
        </td>
        <td className={listTableStyles.cell}>
          <span className={statusTone}>{STATUS_LABELS[row.status]}</span>
        </td>
        <td className={`${listTableStyles.cell} ${styles.mono}`}>
          {op && op.maxFreezeMs > 0 ? <span className={styles.red}>{formatDuration(op.maxFreezeMs)}</span> : '—'}
        </td>
      </tr>
      {expanded ? (
        <tr className={styles.detailRow}>
          <td colSpan={7} className={styles.detailCell}>
            <div className={styles.facts}>
              {row.queuedMs !== null && row.queuedMs >= 200 ? (
                <p className={styles.callout}>
                  Waited {formatDuration(row.queuedMs)} before the hub could even start it: the hub was frozen or busy.
                  The hub&apos;s own work took {formatDuration(op?.durationMs ?? 0)}.
                </p>
              ) : null}
              {row.status === 'waiting' ? (
                <p className={styles.callout}>
                  Sent {formatDuration(durationMs)} ago and the hub hasn&apos;t started it. It is likely frozen; the step
                  breakdown appears once it answers.
                </p>
              ) : null}
              {row.error ? <p className={styles.error}>{row.error}</p> : null}
              <dl className={styles.factGrid}>
                {row.clientDurationMs !== null ? (
                  <Fact label="Browser waited" value={formatDuration(row.clientDurationMs)} />
                ) : null}
                {op?.durationMs != null ? <Fact label="Hub work" value={formatDuration(op.durationMs)} /> : null}
                {op ? <Fact label="Blocking time" value={formatDuration(op.blockingMs)} /> : null}
                {op ? <Fact label="Longest freeze" value={formatDuration(op.maxFreezeMs)} /> : null}
                {op ? <Fact label="Others running at start" value={String(op.concurrentOps)} /> : null}
                {row.httpStatus !== null ? <Fact label="HTTP" value={String(row.httpStatus)} /> : null}
                {op?.path ? <Fact label="Request" value={`${op.method} ${op.path}`.trim()} /> : null}
              </dl>
            </div>
            {op ? <StepWaterfall op={op} totalMs={op.durationMs ?? durationMs} /> : null}
            {row.source === 'action' ? (
              <p className={styles.note}>
                Measured in the browser from your click until the table showed the result, including job polling and
                refreshes.
              </p>
            ) : null}
          </td>
        </tr>
      ) : null}
    </Fragment>
  );
};

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className={styles.factLabel}>{label}</dt>
    <dd className={styles.factValue}>{value}</dd>
  </div>
);

const styles = {
  mono: `tabular-nums`,
  green: `text-emerald-700`,
  amber: `text-amber-600 font-medium`,
  red: `text-red-600 font-semibold`,
  tag: `
    ml-2 rounded bg-blue-50 px-1.5 py-px text-[10px] font-normal text-blue-700
  `,
  statusOk: `text-emerald-700`,
  statusFailed: `font-medium text-red-600`,
  statusRunning: `text-blue-700`,
  statusWaiting: `font-medium text-amber-600`,
  detailRow: `
    border-b border-gray-200 bg-gray-50
  `,
  detailCell: `
    space-y-3 px-4 py-3
  `,
  facts: `
    space-y-2
  `,
  callout: `
    rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900
  `,
  error: `
    rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800
  `,
  factGrid: `
    grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-4
  `,
  factLabel: `
    text-[10px] uppercase tracking-wide text-gray-500
  `,
  factValue: `
    truncate text-xs tabular-nums text-gray-900
  `,
  note: `
    text-[11px] text-gray-500
  `,
};
