import { getSetupHandoffApi } from '@/api/setup-stages';
import type { AppThunk } from '@/store/store';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';
import { SetupHandoffsActions } from '@/store/dumps/setupHandoffs';

/**
 * Load how to call the project from another device (web ADR 027). Prefills the Try form with the first
 * GET endpoint that has no path params.
 */
export const loadSetupHandoffThunk =
  (projectId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    dispatch(SetupStagesBuilderActions.setHandoffStatus({ status: 'loading' }));
    const result = await getSetupHandoffApi(projectId);
    if (!result.success || !result.data) {
      dispatch(SetupStagesBuilderActions.setHandoffStatus({ status: 'error', error: result.error ?? 'Could not load the handoff' }));
      return result.httpStatus === 400 ? 400 : 500;
    }
    dispatch(SetupHandoffsActions.upsertSetupHandoff(result.data));
    dispatch(SetupStagesBuilderActions.setHandoffStatus({ status: 'loaded' }));
    if (!getState().setupStagesBuilder.tryPath) {
      const first = result.data.endpoints.find((endpoint) => endpoint.method === 'GET' && !endpoint.path.includes(':'));
      if (first) {
        dispatch(SetupStagesBuilderActions.setTryMethod('GET'));
        dispatch(SetupStagesBuilderActions.setTryPath(first.path));
      }
    }
    return 200;
  };
