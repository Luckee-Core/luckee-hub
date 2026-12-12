import type { AppThunk } from '@/store/store';
import { CodeControlImportBuilderActions } from '@/store/builders/codeControlImportBuilder';
import { loadCodeControlSystemsThunk } from './load-code-control-systems-thunk';

/**
 * Open the Add from Code Control modal and fetch the latest list.
 */
export const openCodeControlImportModalThunk =
  (): AppThunk<Promise<200 | 400 | 500>> => async (dispatch) => {
    dispatch(CodeControlImportBuilderActions.setModalOpen(true));
    return dispatch(loadCodeControlSystemsThunk());
  };
