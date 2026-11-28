import type { AppThunk } from '@/store/store';
import { CodeControlImportBuilderActions } from '@/store/builders/codeControlImportBuilder';

/**
 * Close the Add from Code Control modal.
 */
export const closeCodeControlImportModalThunk =
  (): AppThunk<Promise<200>> => async (dispatch) => {
    dispatch(CodeControlImportBuilderActions.setModalOpen(false));
    return 200;
  };
