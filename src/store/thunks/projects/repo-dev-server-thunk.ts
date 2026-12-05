import { closeRepoDevServerApi, runRepoDevServerApi } from '@/api/projects';
import type { AppThunk } from '@/store/store';
import { TerminalSidebarBuilderActions } from '@/store/builders/terminalSidebarBuilder';
import { setTerminalSidebarOpenThunk } from '@/store/thunks/terminal-sidebar/set-terminal-sidebar-open-thunk';
import { syncTerminalSessionsThunk } from '@/store/thunks/terminal-sidebar/sync-terminal-sessions-thunk';
import { trackUserAction } from '@/utils/activity';

type RepoDevServerResult = { status: 200 | 400 | 500; error?: string };

/**
 * Start one console / dispatcher / dispatcher-web / mobile repo of the current project,
 * then focus its terminal in the sidebar.
 */
export const runRepoDevServerThunk =
  (repoName: string): AppThunk<Promise<RepoDevServerResult>> =>
  async (dispatch, getState) => {
    const projectId = getState().currentProject.id;
    if (!projectId) {
      return { status: 400, error: 'No project selected' };
    }
    let error: string | undefined;
    const status = await trackUserAction('start', `Start ${repoName}`, projectId, async () => {
      const result = await runRepoDevServerApi(projectId, repoName);
      if (!result.success) {
        error = result.error ?? `Failed to start ${repoName}`;
        return result.httpStatus === 400 ? 400 : 500;
      }
      await dispatch(syncTerminalSessionsThunk({ mode: 'sync' }));
      const session = Object.values(getState().terminalSessions).find(
        (candidate) => candidate.projectId === projectId && candidate.repoName === repoName,
      );
      if (session) {
        await dispatch(setTerminalSidebarOpenThunk(true));
        dispatch(TerminalSidebarBuilderActions.setActiveTerminalSessionId(session.sessionId));
      }
      return 200;
    });
    return { status, error };
  };

/**
 * Stop one console / dispatcher / dispatcher-web / mobile repo of the current project.
 */
export const closeRepoDevServerThunk =
  (repoName: string): AppThunk<Promise<RepoDevServerResult>> =>
  async (dispatch, getState) => {
    const projectId = getState().currentProject.id;
    if (!projectId) {
      return { status: 400, error: 'No project selected' };
    }
    let error: string | undefined;
    const status = await trackUserAction('stop', `Stop ${repoName}`, projectId, async () => {
      const result = await closeRepoDevServerApi(projectId, repoName);
      await dispatch(syncTerminalSessionsThunk({ mode: 'sync' }));
      if (!result.success) {
        error = result.error ?? `Failed to stop ${repoName}`;
        return result.httpStatus === 400 ? 400 : 500;
      }
      return 200;
    });
    return { status, error };
  };
