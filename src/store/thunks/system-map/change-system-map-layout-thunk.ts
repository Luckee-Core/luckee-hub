import { putSystemMapLayoutApi } from '@/api/system-map';
import { writeSystemMapLayoutDraft } from '@/config/system-map-layout-draft-storage';
import type { SystemMapLayout } from '@/model';
import { SystemMapLayoutActions } from '@/store/config/systemMapLayout';
import type { AppThunk } from '@/store/store';

let saving = false;

/**
 * Applies a change to the arrangement at once and saves it. One save runs at a time; changes made
 * meanwhile are sent by one more save, so an older layout never lands last. `() => ({})` retries.
 * Until the save is confirmed the change is also kept in this browser, so a refresh cannot lose it.
 */
export const changeSystemMapLayoutThunk =
  (change: (layout: SystemMapLayout) => Partial<SystemMapLayout>): AppThunk<Promise<200 | 500>> =>
  async (dispatch, getState) => {
    if (getState().systemMapLayout.status !== 'ready') return 500;
    dispatch(SystemMapLayoutActions.patchLayout(change(getState().systemMapLayout.layout)));
    writeSystemMapLayoutDraft(getState().systemMapLayout.layout);
    dispatch(SystemMapLayoutActions.markSaving());
    if (saving) return 200;
    saving = true;
    try {
      for (;;) {
        const sent = getState().systemMapLayout.layout;
        const result = await putSystemMapLayoutApi(sent);
        if (getState().systemMapLayout.layout !== sent) continue;
        if (!result.success) {
          dispatch(SystemMapLayoutActions.setSaveFailed(result.error ?? 'Could not save the layout'));
          return 500;
        }
        writeSystemMapLayoutDraft(null);
        dispatch(SystemMapLayoutActions.markSaved());
        return 200;
      }
    } finally {
      saving = false;
    }
  };
