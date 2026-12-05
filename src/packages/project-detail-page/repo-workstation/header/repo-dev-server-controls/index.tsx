'use client';

import { useState } from 'react';

import type { HubProjectRepo } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { closeRepoDevServerThunk, runRepoDevServerThunk } from '@/store/thunks/projects';

type RepoDevServerControlsProps = {
  repo: HubProjectRepo;
};

/**
 * Start / Stop for a console, dispatcher, dispatcher-web or mobile repo. Project Run does not
 * start these; each runs `npm run dev` in its own hub terminal on its registry port.
 */
export const RepoDevServerControls = ({ repo }: RepoDevServerControlsProps) => {
  const dispatch = useAppDispatch();
  const projectId = useAppSelector((s) => s.currentProject.id);
  const isRunning = useAppSelector((s) =>
    Object.values(s.terminalSessions).some(
      (session) => session.projectId === projectId && session.repoName === repo.repoName,
    ),
  );
  const [busy, setBusy] = useState<'start' | 'stop' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cloned = repo.dirExists === true;
  const port = repo.repoType === 'nextjs' ? repo.defaultWebPortStart : repo.defaultApiPort;

  const run = async (action: 'start' | 'stop') => {
    setBusy(action);
    setError(null);
    const thunk = action === 'start' ? runRepoDevServerThunk : closeRepoDevServerThunk;
    const result = await dispatch(thunk(repo.repoName));
    setBusy(null);
    if (result.status !== 200) {
      setError(result.error ?? null);
    }
  };

  return (
    <div className={styles.row}>
      <span className={isRunning ? styles.chipUp : styles.chipDown}>
        <span className={isRunning ? styles.dotUp : styles.dotDown} aria-hidden />
        {isRunning ? `Running${port ? ` :${port}` : ''}` : 'Not running in hub'}
      </span>
      {isRunning ? (
        <button
          type="button"
          className={styles.button}
          disabled={busy !== null}
          onClick={() => void run('stop')}
        >
          {busy === 'stop' ? 'Stopping…' : 'Stop'}
        </button>
      ) : (
        <button
          type="button"
          className={styles.button}
          disabled={busy !== null || !cloned}
          title={cloned ? `Start ${repo.repoName}${port ? ` on :${port}` : ''}` : 'Run Setup to clone this repo first'}
          onClick={() => void run('start')}
        >
          {busy === 'start' ? 'Starting…' : 'Start'}
        </button>
      )}
      {error && busy === null ? (
        <span className={styles.error} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
};

const styles = {
  row: `flex items-center gap-2`,
  chipUp: `
    inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium font-mono
    bg-green-50 text-green-800 border border-green-200
  `,
  chipDown: `
    inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium font-mono
    bg-gray-50 text-gray-600 border border-gray-200
  `,
  error: `text-xs text-red-600`,
  dotUp: `h-1.5 w-1.5 rounded-full bg-green-500`,
  dotDown: `h-1.5 w-1.5 rounded-full bg-gray-300`,
  button: `
    inline-flex h-8 items-center rounded border border-gray-300 bg-white px-3 text-xs font-medium
    text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
  `,
};
