import { importCodeControlSystemApi } from '@/api/code-control';
import type { AppThunk } from '@/store/store';
import { CodeControlImportBuilderActions } from '@/store/builders/codeControlImportBuilder';
import { loadProjectsThunk } from '@/store/thunks/projects/load-projects-thunk';
import { setupProjectThunk } from '@/store/thunks/projects/setup-project-thunk';
import { loadCodeControlSystemsThunk } from './load-code-control-systems-thunk';

type ImportOptions = {
  /** After adding, close the modal and run hub Setup (clone + install every repo). */
  setupAfter?: boolean;
};

/**
 * Add (or refresh) a Code Control software system in the hub catalog, optionally running Setup.
 */
export const importCodeControlSystemThunk =
  (softwareSystemId: string, options: ImportOptions = {}): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    if (getState().codeControlImportBuilder.importingId) {
      return 400;
    }
    dispatch(CodeControlImportBuilderActions.setImportingId(softwareSystemId));
    const result = await importCodeControlSystemApi(softwareSystemId);
    dispatch(CodeControlImportBuilderActions.setImportingId(null));

    if (!result.success || !result.data) {
      dispatch(CodeControlImportBuilderActions.setError(result.error ?? 'Import failed'));
      return result.httpStatus === 400 ? 400 : 500;
    }

    const { projectId, created, repoNames, warnings } = result.data;
    const verb = created ? 'Added' : 'Refreshed';
    const warningText = warnings.length > 0 ? ` ${warnings.join(' ')}` : '';
    dispatch(
      CodeControlImportBuilderActions.setMessage(
        `${verb} ${projectId} with ${repoNames.length} repo${repoNames.length === 1 ? '' : 's'}.${warningText}`,
      ),
    );

    await Promise.all([dispatch(loadProjectsThunk()), dispatch(loadCodeControlSystemsThunk())]);

    if (options.setupAfter) {
      dispatch(CodeControlImportBuilderActions.setModalOpen(false));
      return dispatch(setupProjectThunk(projectId));
    }
    return 200;
  };
