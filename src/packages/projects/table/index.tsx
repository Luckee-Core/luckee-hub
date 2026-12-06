'use client';

import { Loader2 } from 'lucide-react';
import { useMemo } from 'react';
import { useAppSelector } from '@/store';
import { listTableStyles } from '@/components/list-table-styles';
import { ProjectsTableLoadingState } from './loading-state';
import { ProjectsTableView } from './table-view';

export const ProjectsTable = () => {
  const projects = useAppSelector((s) => s.projects);
  const projectsBuilder = useAppSelector((s) => s.projectsBuilder);

  const projectsList = useMemo(() => Object.values(projects), [projects]);
  const { listLoadStatus, listError, catalogWarning, runtimeProbePendingIds, runtimeProbeTotal } =
    projectsBuilder;
  const probedCount = runtimeProbeTotal - runtimeProbePendingIds.length;

  if ((listLoadStatus === 'idle' || listLoadStatus === 'loading') && projectsList.length === 0) {
    return <ProjectsTableLoadingState />;
  }

  if (listLoadStatus === 'error') {
    return (
      <p className={styles.error}>
        {listError ?? 'Failed to load projects. Is luckee-hub-express-server running on :3001?'}
      </p>
    );
  }

  if (projectsList.length === 0) {
    return (
      <div className={listTableStyles.tableWrapper}>
        <div className={listTableStyles.emptyState}>
          <p className={listTableStyles.emptyText}>No projects in registry.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      {catalogWarning ? (
        <p className={styles.catalogWarning} role="status">
          {catalogWarning}
        </p>
      ) : null}
      {listError ? (
        <p className={styles.error} role="alert">
          {listError}
        </p>
      ) : null}
      {runtimeProbePendingIds.length > 0 ? (
        <p className={styles.probeStatus} role="status" aria-live="polite">
          <Loader2 className={styles.probeSpinner} aria-hidden />
          Checking running servers… {probedCount} of {runtimeProbeTotal}
        </p>
      ) : null}
      <ProjectsTableView projects={projectsList} />
    </div>
  );
};

const styles = {
  root: `
    space-y-3
  `,
  error: `
    text-sm text-red-700
  `,
  catalogWarning: `
    text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2
  `,
  probeStatus: `
    flex items-center gap-1.5 text-xs text-gray-500
  `,
  probeSpinner: `
    h-3.5 w-3.5 animate-spin text-blue-600
  `,
};
