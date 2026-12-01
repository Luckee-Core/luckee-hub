import type { AppThunk } from '@/store/store';
import { runtimeSyncSchedulerHandle } from './runtime-sync-scheduler-handle';
import { syncProjectsRuntimeThunk } from './sync-projects-runtime-thunk';
import { syncTerminalSessionsThunk } from './sync-terminal-sessions-thunk';
import { toggleTerminalSidebarThunk } from './toggle-terminal-sidebar-thunk';

/** Terminal sessions only change through hub actions, which refresh right away; this catches the rest. */
export const TERMINAL_SYNC_INTERVAL_MS = 60_000;
/** Catches servers that started or died outside the hub; Refresh and hub actions update immediately. */
export const RUNTIME_SYNC_INTERVAL_MS = 3 * 60_000;

/**
 * App-wide syncing (ADR 025 G4/G5, ADR 026): list terminals every 60s and probe project ports every
 * 3 min, both skipped while the page is hidden. No full sync on focus / visibility / online: a full
 * terminal sync runs on page load and the Refresh button only. ⌘J / Ctrl+J toggles the terminal sidebar.
 */
export const startRuntimeSyncSchedulerThunk =
  (): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch) => {
    if (runtimeSyncSchedulerHandle.stop) {
      return 200;
    }

    const terminalTimer = window.setInterval(() => {
      if (!document.hidden) {
        void dispatch(syncTerminalSessionsThunk({ trigger: 'poll' }));
      }
    }, TERMINAL_SYNC_INTERVAL_MS);

    const runtimeTimer = window.setInterval(() => {
      if (!document.hidden) {
        void dispatch(syncProjectsRuntimeThunk());
      }
    }, RUNTIME_SYNC_INTERVAL_MS);

    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'j') {
        event.preventDefault();
        void dispatch(toggleTerminalSidebarThunk());
      }
    };

    window.addEventListener('keydown', onKeyDown);

    runtimeSyncSchedulerHandle.stop = () => {
      window.clearInterval(terminalTimer);
      window.clearInterval(runtimeTimer);
      window.removeEventListener('keydown', onKeyDown);
      runtimeSyncSchedulerHandle.stop = null;
    };
    return 200;
  };
