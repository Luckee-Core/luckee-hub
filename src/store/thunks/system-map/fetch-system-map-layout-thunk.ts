import { getSystemMapLayoutApi } from '@/api/system-map';
import { readSystemMapLayoutDraft } from '@/config/system-map-layout-draft-storage';
import { SystemMapLayoutActions } from '@/store/config/systemMapLayout';
import type { AppThunk } from '@/store/store';
import { changeSystemMapLayoutThunk } from './change-system-map-layout-thunk';

/**
 * Loads the saved arrangement. Skipped while a change is unsaved, so it cannot undo one. A change left
 * unsaved by a refresh is put back and saved now.
 */
export const fetchSystemMapLayoutThunk = (): AppThunk<Promise<200 | 500>> => async (dispatch, getState) => {
  if (getState().systemMapLayout.saveStatus !== 'saved') return 200;
  const before = getState().systemMapLayout.layout;
  const result = await getSystemMapLayoutApi();
  if (getState().systemMapLayout.layout !== before) return 200;
  if (!result.success || !result.data) {
    dispatch(SystemMapLayoutActions.setLoadFailed(result.error ?? 'Could not load the saved layout'));
    return 500;
  }
  dispatch(SystemMapLayoutActions.setLayout(result.data));
  const draft = readSystemMapLayoutDraft();
  if (draft) void dispatch(changeSystemMapLayoutThunk(() => draft));
  return 200;
};
