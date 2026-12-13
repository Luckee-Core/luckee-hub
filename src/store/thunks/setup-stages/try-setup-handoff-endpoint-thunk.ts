import { trySetupHandoffEndpointApi } from '@/api/setup-stages';
import type { AppThunk } from '@/store/store';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';

/**
 * Send the Try form through the main gateway, as the laptop would (web ADR 027). Opt-in: a POST can
 * change data, so it only runs when the person presses Send.
 */
export const trySetupHandoffEndpointThunk =
  (projectId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    const { tryMethod, tryPath, tryBody } = getState().setupStagesBuilder;
    let body: unknown;
    if (tryBody.trim()) {
      try {
        body = JSON.parse(tryBody);
      } catch {
        dispatch(SetupStagesBuilderActions.setTryStatus({ status: 'error', error: 'Body must be JSON', result: null }));
        return 400;
      }
    }
    dispatch(SetupStagesBuilderActions.setTryStatus({ status: 'loading', result: null }));
    const result = await trySetupHandoffEndpointApi(projectId, { method: tryMethod, path: tryPath.trim(), body });
    if (!result.success || !result.data) {
      dispatch(SetupStagesBuilderActions.setTryStatus({ status: 'error', error: result.error ?? 'Call failed', result: null }));
      return result.httpStatus === 400 ? 400 : 500;
    }
    dispatch(SetupStagesBuilderActions.setTryStatus({ status: 'loaded', result: result.data }));
    return 200;
  };
