import { listCodeControlSystemsApi } from '@/api/code-control';
import type { AppThunk } from '@/store/store';
import { CodeControlImportBuilderActions } from '@/store/builders/codeControlImportBuilder';
import { CodeControlSystemsActions } from '@/store/dumps/codeControlSystems';

/**
 * Load Code Control software systems for the Add from Code Control modal.
 */
export const loadCodeControlSystemsThunk =
  (): AppThunk<Promise<200 | 400 | 500>> => async (dispatch, getState) => {
    const hasItems = Object.keys(getState().codeControlSystems).length > 0;
    if (!hasItems) {
      dispatch(CodeControlImportBuilderActions.setLoadStatus('loading'));
    }
    const result = await listCodeControlSystemsApi();
    if (!result.success || !result.data) {
      dispatch(CodeControlImportBuilderActions.setLoadStatus('error'));
      dispatch(CodeControlImportBuilderActions.setError(result.error ?? 'Failed to load Code Control projects'));
      return result.httpStatus === 400 ? 400 : 500;
    }
    dispatch(CodeControlSystemsActions.setCodeControlSystems(result.data));
    dispatch(CodeControlImportBuilderActions.setLoadStatus('loaded'));
    return 200;
  };
