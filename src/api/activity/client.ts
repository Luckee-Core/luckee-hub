import { requestApi } from '@/api/_shared';
import type { ActivitySummaryData, ListActivityData } from '@/model';
import { activityApiBase } from './config';

/** Hub operations changed since `sinceMs` (0 = all recent), plus freezes. Memory-only on the server. */
export const listActivityApi = (sinceMs: number) =>
  requestApi<ListActivityData>(`${activityApiBase}/api/activity?since=${Math.max(0, Math.floor(sinceMs))}`);

/** p50 / p95 per operation kind over the last `windowMs`. */
export const getActivitySummaryApi = (windowMs: number) =>
  requestApi<ActivitySummaryData>(`${activityApiBase}/api/activity/summary?windowMs=${windowMs}`);
