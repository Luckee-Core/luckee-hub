import { endUserAction } from '@/utils/activity';
import { getJobApi } from '@/api/projects';
import type { AppThunk } from '@/store/store';
import { ProjectsBuilderActions } from '@/store/builders/projectsBuilder';
import { RunningJobsActions } from '@/store/dumps/runningJobs';
import { syncTerminalSessionsThunk } from '@/store/thunks/terminal-sidebar/sync-terminal-sessions-thunk';
import { refreshProjectsThunk } from './load-projects-thunk';

const POLL_MS = 2000;
const MAX_POLLS = 90;

const clearRunOperation = (projectId: string): AppThunk => (dispatch) => {
  dispatch(RunningJobsActions.setRunningJob({ projectId, jobId: null }));
  dispatch(ProjectsBuilderActions.setRunInFlightProjectId(null));
};

/**
 * Poll launcher job until completed or failed; refresh project list on success.
 */
export const pollProjectJobThunk =
  (projectId: string, jobId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    for (let i = 0; i < MAX_POLLS; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      const result = await getJobApi(jobId, { trigger: 'poll' });
      if (!result.success || !result.data) {
        continue;
      }

      const { status, sessions = [] } = result.data;
      if (sessions.some((session) => !getState().terminalSessions[session.sessionId])) {
        await dispatch(syncTerminalSessionsThunk());
      }
      if (status === 'running') {
        continue;
      }

      dispatch(clearRunOperation(projectId));
      if (status === 'completed') {
        dispatch(ProjectsBuilderActions.setListError(null));
        await dispatch(refreshProjectsThunk());
        endUserAction('start', projectId, true);
        return 200;
      }
      if (status === 'failed') {
        const message = result.data.message ?? 'Launcher failed';
        dispatch(ProjectsBuilderActions.setListError(message));
        endUserAction('start', projectId, false);
        return 500;
      }
      endUserAction('start', projectId, false);
      return 500;
    }

    dispatch(clearRunOperation(projectId));
    endUserAction('start', projectId, false);
    return 500;
  };
