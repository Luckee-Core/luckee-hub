import { getSystemMapApi } from '@/api/system-map';
import { SystemMapActions } from '@/store/dumps/systemMap';
import type { AppThunk } from '@/store/store';

/** Loads the system map (on page open and from Refresh; it is not polled). */
export const fetchSystemMapThunk = (): AppThunk<Promise<200 | 500>> => async (dispatch, getState) => {
  if (getState().systemMap.isLoading) return 200;
  dispatch(SystemMapActions.markLoading());
  const result = await getSystemMapApi();
  if (!result.success || !result.data) {
    dispatch(SystemMapActions.setError(result.error ?? 'Could not load the system map'));
    return 500;
  }
  dispatch(SystemMapActions.setSystemMap(result.data));
  return 200;
};
