import { getJobApi } from '@/api/projects';
import type { AppThunk } from '@/store/store';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';
import { refreshProjectsThunk } from '@/store/thunks/projects/load-projects-thunk';
import { loadSetupHandoffThunk } from './load-setup-handoff-thunk';
import { probeSetupStagesThunk } from './probe-setup-stages-thunk';

const POLL_MS = 2000;
const MAX_POLLS = 600;

/**
 * Poll a setup-stages job until it ends, then re-probe the stages (and the handoff once verify ran).
 */
export const pollSetupStagesJobThunk =
  (projectId: string, jobId: string): AppThunk<Promise<200 | 500>> =>
  async (dispatch, getState) => {
    for (let i = 0; i < MAX_POLLS; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      if (getState().setupStagesBuilder.runJobId !== jobId) return 200;
      const result = await getJobApi(jobId, { trigger: 'poll' });
      if (!result.success || !result.data) continue;

      const { status, message, steps = [] } = result.data;
      dispatch(SetupStagesBuilderActions.setRunProgress({ message: message ?? null, steps }));
      if (status === 'running') continue;

      dispatch(
        SetupStagesBuilderActions.finishRun({
          status: status === 'completed' ? 'completed' : 'failed',
          message: message ?? (status === 'completed' ? 'Done' : 'Setup failed'),
        }),
      );
      await dispatch(probeSetupStagesThunk(projectId));
      if (steps.some((step) => step.stageId === 'verify')) await dispatch(loadSetupHandoffThunk(projectId));
      if (steps.some((step) => step.stageId === 'repos')) await dispatch(refreshProjectsThunk());
      return status === 'completed' ? 200 : 500;
    }
    dispatch(SetupStagesBuilderActions.setRunError('Setup timed out — check the job and try again'));
    return 500;
  };
