import { getSetupStagesApi } from '@/api/setup-stages';
import type { AppThunk } from '@/store/store';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';
import { SetupStageProbesActions } from '@/store/dumps/setupStageProbes';

/**
 * Probe every setup stage for a project (web ADR 027). Read-only; the last probes stay visible meanwhile.
 */
export const probeSetupStagesThunk =
  (projectId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch) => {
    dispatch(SetupStagesBuilderActions.setProbeStatus({ status: 'loading' }));
    const result = await getSetupStagesApi(projectId);
    if (!result.success || !result.data) {
      dispatch(SetupStagesBuilderActions.setProbeStatus({ status: 'error', error: result.error ?? 'Could not check setup' }));
      return result.httpStatus === 400 ? 400 : 500;
    }
    dispatch(SetupStageProbesActions.upsertSetupStageProbes({ projectId, stages: result.data.stages }));
    dispatch(SetupStagesBuilderActions.setProbeStatus({ status: 'loaded' }));
    return 200;
  };
