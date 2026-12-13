'use client';

import { detailPageStyles } from '@/components/detail-page-styles';
import { useAppDispatch, useAppSelector } from '@/store';
import { probeSetupStagesThunk, runSetupStagesThunk } from '@/store/thunks/setup-stages';

/**
 * Run all setup stages in order, plus a re-check; shows the job's latest message (web ADR 027).
 */
export const RunAllButton = () => {
  const dispatch = useAppDispatch();
  const currentProject = useAppSelector((s) => s.currentProject);
  const { runStatus, runTarget, runMessage, probeStatus } = useAppSelector((s) => s.setupStagesBuilder);
  const busy = runStatus === 'running';

  return (
    <div className={styles.row}>
      <button
        type="button"
        className={detailPageStyles.primaryButton}
        disabled={busy}
        onClick={() => void dispatch(runSetupStagesThunk(currentProject.id))}
      >
        {busy && runTarget === 'all' ? 'Running setup…' : 'Run all stages'}
      </button>
      <button
        type="button"
        className={detailPageStyles.secondaryButton}
        disabled={busy || probeStatus === 'loading'}
        onClick={() => void dispatch(probeSetupStagesThunk(currentProject.id))}
      >
        {probeStatus === 'loading' ? 'Checking…' : 'Check again'}
      </button>
      {runMessage ? (
        <span className={runStatus === 'failed' ? detailPageStyles.errorText : runStatus === 'completed' ? detailPageStyles.successText : styles.muted}>
          {runMessage}
        </span>
      ) : null}
    </div>
  );
};

const styles = {
  row: `flex flex-wrap items-center gap-2`,
  muted: `text-xs text-gray-600`,
};
