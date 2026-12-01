'use client';

import { useAppSelector } from '@/store';
import { formatDuration } from '@/utils/activity';

type HubStatusProps = {
  nowMs: number;
  waitingCount: number;
};

/** Whether hub Express is answering right now; when it isn't, how long and how many requests wait. */
export const HubStatus = ({ nowMs, waitingCount }: HubStatusProps) => {
  const { unansweredSinceMs, lastAnsweredAtMs, runningCount } = useAppSelector((state) => state.serverActivity);
  const stuckMs = unansweredSinceMs !== null ? nowMs - unansweredSinceMs : 0;

  if (lastAnsweredAtMs === null && stuckMs < 3000) {
    return <p className={styles.neutral}>Connecting to hub Express…</p>;
  }
  if (stuckMs >= 3000) {
    return (
      <p className={styles.warning}>
        Hub Express hasn&apos;t answered for {formatDuration(stuckMs)}. It&apos;s probably frozen in synchronous
        work.
        {waitingCount > 0 ? ` ${waitingCount} request(s) waiting.` : ''} Rows below keep updating from the
        browser.
      </p>
    );
  }
  return (
    <p className={styles.ok}>
      Hub answering · {runningCount} operation{runningCount === 1 ? '' : 's'} running on the server
    </p>
  );
};

const styles = {
  neutral: `
    rounded border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600
  `,
  ok: `
    rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800
  `,
  warning: `
    rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900
  `,
};
