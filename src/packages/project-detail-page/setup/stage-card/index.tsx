'use client';

import type { SetupStageId, SetupStageProbe } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { runSetupStagesThunk } from '@/store/thunks/setup-stages';
import { detailPageStyles } from '@/components/detail-page-styles';

type StageCardProps = {
  index: number;
  stageId: SetupStageId;
  label: string;
  probe: SetupStageProbe | undefined;
  runnable: boolean;
};

const statusLabel: Record<SetupStageProbe['status'], string> = {
  ready: 'Ready',
  pending: 'To do',
  blocked: 'Blocked',
  failed: 'Needs attention',
};

/**
 * One setup stage (web ADR 027): status, checks, the step progress while it runs, and a Run button.
 */
export const StageCard = ({ index, stageId, label, probe, runnable }: StageCardProps) => {
  const dispatch = useAppDispatch();
  const currentProject = useAppSelector((s) => s.currentProject);
  const { runStatus, runTarget, runSteps } = useAppSelector((s) => s.setupStagesBuilder);

  const busy = runStatus === 'running';
  const runningHere = busy && (runTarget === stageId || runTarget === 'all');
  const steps = runSteps.filter((step) => step.stageId === stageId);
  const status = probe?.status;

  return (
    <li className={styles.card}>
      <div className={styles.header}>
        <span className={styles.index}>{index + 1}</span>
        <div className={styles.titleBlock}>
          <p className={styles.title}>{label}</p>
          <p className={styles.summary}>
            {probe ? probe.summary : 'Checking…'}
            {probe?.blockedBy ? ` (finish ${probe.blockedBy} first)` : ''}
          </p>
        </div>
        {status ? <span className={statusStyles[status]}>{statusLabel[status]}</span> : null}
        {runnable ? (
          <button
            type="button"
            className={detailPageStyles.secondaryButton}
            disabled={busy}
            onClick={() => void dispatch(runSetupStagesThunk(currentProject.id, stageId))}
          >
            {runningHere && runTarget === stageId ? 'Running…' : status === 'ready' ? 'Run again' : 'Run'}
          </button>
        ) : null}
      </div>

      {steps.length > 0 && (runningHere || runStatus !== 'idle') ? (
        <ul className={styles.list}>
          {steps.map((step) => (
            <li key={step.id} className={styles.item}>
              <span className={stepStyles[step.status] ?? styles.muted}>{step.status}</span>
              <span>{step.label}</span>
              {step.message ? <span className={styles.muted}>— {step.message}</span> : null}
            </li>
          ))}
        </ul>
      ) : probe && probe.checks.length > 0 ? (
        <ul className={styles.list}>
          {probe.checks.map((check) => (
            <li key={check.id} className={styles.item}>
              <span className={checkStyles[check.status]}>{check.status}</span>
              <span>{check.label}</span>
              {check.detail ? <span className={styles.muted}>— {check.detail}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
};

const badge = `shrink-0 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded`;
const tag = `shrink-0 w-14 text-[10px] font-semibold uppercase tracking-wide`;

const styles = {
  card: `bg-white rounded border border-gray-300 px-4 py-3 flex flex-col gap-2`,
  header: `flex items-center gap-3`,
  index: `shrink-0 w-6 h-6 rounded-full bg-gray-100 text-xs font-semibold text-gray-600 flex items-center justify-center`,
  titleBlock: `flex-1 min-w-0`,
  title: `text-sm font-semibold text-gray-900`,
  summary: `text-xs text-gray-500`,
  list: `flex flex-col gap-1 pl-9`,
  item: `flex flex-wrap items-baseline gap-2 text-xs text-gray-800 break-all`,
  muted: `text-gray-500`,
};

const statusStyles: Record<SetupStageProbe['status'], string> = {
  ready: `${badge} bg-green-50 text-green-700`,
  pending: `${badge} bg-gray-100 text-gray-600`,
  blocked: `${badge} bg-gray-100 text-gray-500`,
  failed: `${badge} bg-red-50 text-red-700`,
};

const checkStyles: Record<string, string> = {
  pass: `${tag} text-green-700`,
  warn: `${tag} text-amber-600`,
  fail: `${tag} text-red-700`,
  pending: `${tag} text-gray-500`,
  skipped: `${tag} text-gray-400`,
};

const stepStyles: Record<string, string> = {
  done: `${tag} text-green-700`,
  running: `${tag} text-blue-600`,
  failed: `${tag} text-red-700`,
  pending: `${tag} text-gray-500`,
  skipped: `${tag} text-gray-400`,
};
