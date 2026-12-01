'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { startActivityPollingThunk, stopActivityPollingThunk } from '@/store/thunks/activity';
import {
  buildFeedRows,
  getClientActivitySnapshot,
  rowDurationMs,
  SLOW_MS,
  subscribeClientActivity,
  type FeedRow,
} from '@/utils/activity';
import { ActivityFilters } from './filters';
import { FreezeTimeline } from './freeze-timeline';
import { HubStatus } from './hub-status';
import { LiveFeed } from './live-feed';
import { SummaryCards } from './summary-cards';

const isBackground = (row: FeedRow): boolean => row.trigger === 'poll' || row.kind === 'job-status';

/**
 * Activity monitor (ADR 026): every hub operation with its duration and step breakdown. Renders before
 * app init finishes and keeps ticking from the browser layer while hub Express is frozen.
 */
export const Activity = () => {
  const dispatch = useAppDispatch();
  const operations = useAppSelector((state) => state.serverActivity.operations);
  const filters = useAppSelector((state) => state.activityBuilder);
  const client = useSyncExternalStore(subscribeClientActivity, getClientActivitySnapshot, getClientActivitySnapshot);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    dispatch(startActivityPollingThunk());
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      dispatch(stopActivityPollingThunk());
      window.clearInterval(tick);
    };
  }, [dispatch]);

  const allRows = useMemo(
    () => buildFeedRows(Object.values(operations), client.requests, client.actions),
    [operations, client],
  );

  const hiddenBackgroundCount = useMemo(
    () => (filters.showBackground ? 0 : allRows.filter(isBackground).length),
    [allRows, filters.showBackground],
  );

  const rows = useMemo(
    () =>
      allRows.filter((row) => {
        if (!filters.showBackground && isBackground(row)) return false;
        if (filters.kind !== 'all' && row.kind !== filters.kind) return false;
        if (filters.failuresOnly && row.status !== 'failed') return false;
        if (filters.slowOnly && rowDurationMs(row, nowMs) < SLOW_MS) return false;
        return true;
      }),
    [allRows, filters, nowMs],
  );

  const waitingCount = useMemo(() => allRows.filter((row) => row.status === 'waiting').length, [allRows]);

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <h1 className={styles.title}>Activity</h1>
        <p className={styles.subtitle}>
          Everything the hub does (loading servers, starting, stopping, syncing) and how long each took. Click a row
          for the step-by-step breakdown.
        </p>
      </div>
      <HubStatus nowMs={nowMs} waitingCount={waitingCount} />
      <SummaryCards />
      <FreezeTimeline nowMs={nowMs} />
      <ActivityFilters hiddenBackgroundCount={hiddenBackgroundCount} />
      <LiveFeed rows={rows} nowMs={nowMs} />
    </div>
  );
};

const styles = {
  page: `
    w-full flex flex-col gap-4
  `,
  intro: `
    flex flex-col gap-0.5
  `,
  title: `
    text-lg font-semibold text-gray-900
  `,
  subtitle: `
    text-sm text-gray-600
  `,
};
