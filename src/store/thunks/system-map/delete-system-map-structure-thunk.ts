import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import type { AppThunk } from '@/store/store';
import { changeSystemMapLayoutThunk } from './change-system-map-layout-thunk';

/** Deletes a structure with its arrangement and goes back to Main. The projects are not touched. */
export const deleteSystemMapStructureThunk =
  (id: string): AppThunk<Promise<200 | 500>> =>
  async (dispatch, getState) => {
    if (getState().systemMapLayout.status !== 'ready') return 500;
    dispatch(SystemMapBuilderActions.setView('main'));
    return dispatch(
      changeSystemMapLayoutThunk(({ structures }) => ({ structures: structures.filter((row) => row.id !== id) })),
    );
  };
