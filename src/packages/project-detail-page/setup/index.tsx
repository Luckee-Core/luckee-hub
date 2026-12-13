'use client';

import type { SetupStageId } from '@/model';
import { useAppSelector } from '@/store';
import { detailPageStyles } from '@/components/detail-page-styles';
import { HandoffPanel } from './handoff-panel';
import { RunAllButton } from './run-all-button';
import { StageCard } from './stage-card';

const STAGES: { id: SetupStageId; label: string; runnable: boolean }[] = [
  { id: 'repos', label: 'Repos', runnable: true },
  { id: 'database', label: 'Database', runnable: true },
  { id: 'env', label: 'Environment', runnable: true },
  { id: 'gateway', label: 'Main gateway', runnable: true },
  { id: 'verify', label: 'Verify', runnable: true },
  { id: 'handoff', label: 'Call from your laptop', runnable: false },
];

/**
 * Setup tab (web ADR 027): each hub setup stage as a card, Run all, and the laptop handoff.
 */
export const ProjectDetailSetup = () => {
  const probes = useAppSelector((s) => s.setupStageProbes[s.currentProject.id]);
  const { probeError } = useAppSelector((s) => s.setupStagesBuilder);
  const hasDispatcher = useAppSelector((s) =>
    s.projectRepos.some((repo) => repo.projectId === s.currentProject.id && repo.role === 'dispatcher'),
  );

  return (
    <div className={styles.page}>
      <RunAllButton />
      {probeError ? <p className={detailPageStyles.errorText}>{probeError}</p> : null}
      <ol className={styles.list}>
        {STAGES.map((stage, index) => (
          <StageCard
            key={stage.id}
            index={index}
            stageId={stage.id}
            label={stage.label}
            runnable={stage.runnable}
            probe={probes?.find((probe) => probe.stageId === stage.id)}
          />
        ))}
      </ol>
      {hasDispatcher ? <HandoffPanel /> : null}
    </div>
  );
};

const styles = {
  page: `flex flex-col gap-4`,
  list: `flex flex-col gap-2`,
};
