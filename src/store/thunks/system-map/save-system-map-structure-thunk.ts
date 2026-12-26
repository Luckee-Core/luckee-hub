import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import type { AppThunk } from '@/store/store';
import { createOpId } from '@/utils/activity';
import { changeSystemMapLayoutThunk } from './change-system-map-layout-thunk';

/** Saves the structure being edited and shows it. */
export const saveSystemMapStructureThunk = (): AppThunk<Promise<200 | 500>> => async (dispatch, getState) => {
  const draft = getState().systemMapBuilder.structureDraft;
  const name = draft?.name.trim();
  if (!draft || !name || draft.projectIds.length === 0) return 500;
  if (getState().systemMapLayout.status !== 'ready') return 500;
  const { projectIds } = draft;
  const id = draft.id ?? `structure-${createOpId()}`;
  const saved = dispatch(
    changeSystemMapLayoutThunk(({ structures }) => ({
      structures: structures.some((row) => row.id === id)
        ? structures.map((row) => (row.id === id ? { ...row, name, projectIds } : row))
        : [...structures, { id, name, projectIds, positions: {}, labels: [], groups: [] }],
    })),
  );
  dispatch(SystemMapBuilderActions.setView(id));
  return saved;
};
