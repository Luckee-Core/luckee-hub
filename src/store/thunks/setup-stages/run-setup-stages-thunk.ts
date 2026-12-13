import { runSetupStagesApi } from '@/api/setup-stages';
import type { SetupStageId } from '@/model';
import type { AppThunk } from '@/store/store';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';
import { pollSetupStagesJobThunk } from './poll-setup-stages-job-thunk';

/**
 * Run one setup stage, or every runnable stage when `stageId` is omitted (web ADR 027), and poll the job.
 */
export const runSetupStagesThunk =
  (projectId: string, stageId?: SetupStageId): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch) => {
    const result = await runSetupStagesApi(projectId, stageId ? [stageId] : undefined);
    if (!result.success || !result.data) {
      dispatch(SetupStagesBuilderActions.setRunError(result.error ?? 'Could not start setup'));
      return result.httpStatus === 400 ? 400 : 500;
    }
    dispatch(SetupStagesBuilderActions.startRun({ projectId, jobId: result.data.jobId, target: stageId ?? 'all' }));
    return dispatch(pollSetupStagesJobThunk(projectId, result.data.jobId));
  };
