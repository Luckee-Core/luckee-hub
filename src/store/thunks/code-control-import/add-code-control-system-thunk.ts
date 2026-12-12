import { addCodeControlSystemApi } from '@/api/code-control';
import type { AppThunk } from '@/store/store';
import { CodeControlImportBuilderActions } from '@/store/builders/codeControlImportBuilder';
import { loadProjectsThunk } from '@/store/thunks/projects/load-projects-thunk';
import { setupProjectThunk } from '@/store/thunks/projects/setup-project-thunk';
import { loadCodeControlSystemsThunk } from './load-code-control-systems-thunk';

type AddOptions = {
  /** After adding, close the modal and run hub Setup (clone + install every repo). */
  setupAfter?: boolean;
};

/**
 * Show a Code Control software system in the hub, optionally running Setup.
 */
export const addCodeControlSystemThunk =
  (softwareSystemId: string, options: AddOptions = {}): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    if (getState().codeControlImportBuilder.importingId) {
      return 400;
    }
    dispatch(CodeControlImportBuilderActions.setImportingId(softwareSystemId));
    const result = await addCodeControlSystemApi(softwareSystemId);
    dispatch(CodeControlImportBuilderActions.setImportingId(null));

    if (!result.success || !result.data) {
      dispatch(CodeControlImportBuilderActions.setError(result.error ?? 'Add failed'));
      return result.httpStatus === 400 ? 400 : 500;
    }

    const { hubProjectId, alreadyInHub } = result.data;
    dispatch(
      CodeControlImportBuilderActions.setMessage(
        alreadyInHub ? `${hubProjectId} is already in the hub.` : `Added ${hubProjectId} to the hub.`,
      ),
    );

    await Promise.all([dispatch(loadProjectsThunk()), dispatch(loadCodeControlSystemsThunk())]);

    if (options.setupAfter) {
      dispatch(CodeControlImportBuilderActions.setModalOpen(false));
      return dispatch(setupProjectThunk(hubProjectId));
    }
    return 200;
  };
