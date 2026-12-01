import { getActivitySummaryApi, listActivityApi } from '@/api/activity';
import type { AppThunk } from '@/store/store';
import { ServerActivityActions } from '@/store/dumps/serverActivity';

const POLL_MS = 2000;
const SUMMARY_EVERY_N_POLLS = 8;
/** Re-ask for a little overlap so an op that changed during the previous response is not missed. */
const SINCE_OVERLAP_MS = 3000;
const SUMMARY_WINDOW_MS = { hour: 60 * 60 * 1000, day: 24 * 60 * 60 * 1000 } as const;

let timer: ReturnType<typeof setInterval> | null = null;
let pollInFlight = false;
let pollCount = 0;

/** One poll: operations changed since the last answer. Memory-only on the server, so it is cheap. */
export const fetchActivityThunk = (): AppThunk<Promise<200 | 500>> => async (dispatch, getState) => {
  const { lastServerNowMs } = getState().serverActivity;
  dispatch(ServerActivityActions.markPollSent());
  const result = await listActivityApi(lastServerNowMs > 0 ? lastServerNowMs - SINCE_OVERLAP_MS : 0);
  if (!result.success || !result.data) return 500;
  dispatch(ServerActivityActions.mergeActivity(result.data));
  return 200;
};

export const fetchActivitySummaryThunk = (): AppThunk<Promise<200 | 500>> => async (dispatch, getState) => {
  const result = await getActivitySummaryApi(SUMMARY_WINDOW_MS[getState().activityBuilder.summaryWindow]);
  if (!result.success || !result.data) return 500;
  dispatch(ServerActivityActions.setSummary(result.data));
  return 200;
};

/**
 * Poll every 2s while the Activity page is open (summary every ~16s). A poll the frozen hub has not
 * answered yet is not stacked: the page shows "hub not answering" from the browser layer instead.
 */
export const startActivityPollingThunk = (): AppThunk => (dispatch) => {
  if (timer) return;
  const tick = (): void => {
    if (document.hidden || pollInFlight) return;
    pollInFlight = true;
    const withSummary = pollCount % SUMMARY_EVERY_N_POLLS === 0;
    pollCount += 1;
    void dispatch(fetchActivityThunk())
      .then(() => (withSummary ? dispatch(fetchActivitySummaryThunk()) : undefined))
      .finally(() => {
        pollInFlight = false;
      });
  };
  tick();
  timer = setInterval(tick, POLL_MS);
};

export const stopActivityPollingThunk = (): AppThunk => () => {
  if (timer) clearInterval(timer);
  timer = null;
  pollCount = 0;
};
