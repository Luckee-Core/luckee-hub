'use client';

import { useMemo } from 'react';
import { useAppSelector } from '@/store';
import { formatDuration } from '@/utils/activity';

const WINDOW_MS = 30 * 60 * 1000;

type FreezeTimelineProps = {
  nowMs: number;
};

/** Last 30 min of hub freezes on a strip, plus the most recent ones with what caused them. */
export const FreezeTimeline = ({ nowMs }: FreezeTimelineProps) => {
  const freezes = useAppSelector((state) => state.serverActivity.freezes);
  const recent = useMemo(
    () => freezes.filter((freeze) => freeze.atMs + freeze.durationMs >= nowMs - WINDOW_MS),
    [freezes, nowMs],
  );
  const latest = useMemo(() => [...recent].sort((a, b) => b.atMs - a.atMs).slice(0, 5), [recent]);
  const windowStart = nowMs - WINDOW_MS;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>Hub freezes (last 30 min)</h2>
        <p className={styles.subtitle}>
          While frozen, hub Express answers nothing: tables, starts and stops all wait.
        </p>
      </div>
      <div className={styles.body}>
        <div className={styles.strip} aria-label="Freeze timeline">
          {recent.map((freeze) => {
            const left = Math.max(0, ((freeze.atMs - windowStart) / WINDOW_MS) * 100);
            const width = Math.max(0.3, (freeze.durationMs / WINDOW_MS) * 100);
            return (
              <span
                key={freeze.id}
                className={freeze.durationMs >= 5000 ? styles.barSevere : styles.bar}
                style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}
                title={`${formatDuration(freeze.durationMs)} at ${new Date(freeze.atMs).toLocaleTimeString()}${
                  freeze.cause ? ` — ${freeze.cause}` : ''
                }`}
              />
            );
          })}
        </div>
        <div className={styles.axis}>
          <span>30 min ago</span>
          <span>now</span>
        </div>
        {latest.length === 0 ? (
          <p className={styles.empty}>No freezes. The hub answered requests the whole time.</p>
        ) : (
          <ul className={styles.list}>
            {latest.map((freeze) => (
              <li key={freeze.id} className={styles.item}>
                <span className={freeze.durationMs >= 5000 ? styles.durationSevere : styles.duration}>
                  {formatDuration(freeze.durationMs)}
                </span>
                <span className={styles.time}>{new Date(freeze.atMs).toLocaleTimeString()}</span>
                <span className={styles.cause}>{freeze.cause ?? 'No timed command overlapped (startup or GC)'}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

const styles = {
  panel: `
    bg-white rounded border border-gray-300
  `,
  header: `
    border-b border-gray-300 bg-gray-50 px-4 py-3
  `,
  title: `
    text-sm font-semibold text-gray-900
  `,
  subtitle: `
    mt-0.5 text-xs text-gray-500
  `,
  body: `
    px-4 py-3
  `,
  strip: `
    relative h-5 w-full overflow-hidden rounded bg-gray-100
  `,
  bar: `
    absolute top-0 h-full rounded-sm bg-amber-400
  `,
  barSevere: `
    absolute top-0 h-full rounded-sm bg-red-500
  `,
  axis: `
    mt-1 flex justify-between text-[10px] text-gray-400
  `,
  empty: `
    mt-2 text-xs text-gray-500
  `,
  list: `
    mt-2 space-y-1
  `,
  item: `
    flex items-baseline gap-3 text-xs
  `,
  duration: `
    w-14 shrink-0 font-semibold tabular-nums text-amber-600
  `,
  durationSevere: `
    w-14 shrink-0 font-semibold tabular-nums text-red-600
  `,
  time: `
    w-20 shrink-0 tabular-nums text-gray-500
  `,
  cause: `
    min-w-0 truncate font-mono text-[11px] text-gray-700
  `,
};
