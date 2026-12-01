import { Loader2 } from 'lucide-react';

import type { HookStatus } from '@/model';

type ProjectsHookStatusBadgeProps = {
  hookStatus: HookStatus;
  compact?: boolean;
  /** Live running-status probe in flight: show "Checking…" instead of a stale status. */
  checking?: boolean;
};

const LABELS: Record<HookStatus, string> = {
  catalog: 'Almost ready',
  disabled: 'Disabled',
  missing: 'Missing paths',
  cloned: 'Cloned',
  configured: 'Configured',
  api_running: 'API running',
  web_running: 'Web running',
  ready: 'Ready',
};

const COLORS: Record<HookStatus, string> = {
  catalog: 'bg-gray-100 text-gray-600',
  disabled: 'bg-gray-200 text-gray-500',
  missing: 'bg-red-100 text-red-700',
  cloned: 'bg-yellow-100 text-yellow-800',
  configured: 'bg-blue-100 text-blue-800',
  api_running: 'bg-indigo-100 text-indigo-800',
  web_running: 'bg-purple-100 text-purple-800',
  ready: 'bg-green-100 text-green-800',
};

export const ProjectsHookStatusBadge = ({
  hookStatus,
  compact,
  checking,
}: ProjectsHookStatusBadgeProps) => {
  if (checking) {
    return (
      <span
        className={`${compact ? styles.badgeCompact : styles.badge} ${styles.checking}`}
        title="Checking whether this project's servers are running"
        aria-busy
      >
        <Loader2 className={styles.spinner} aria-hidden />
        Checking…
      </span>
    );
  }
  return (
    <span className={`${compact ? styles.badgeCompact : styles.badge} ${COLORS[hookStatus]}`}>
      {LABELS[hookStatus]}
    </span>
  );
};

const styles = {
  badge: `
    shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium
  `,
  badgeCompact: `
    shrink-0 rounded-full px-2 py-0 text-[10px] font-medium leading-5
  `,
  checking: `
    inline-flex items-center gap-1 bg-gray-100 text-gray-500 animate-pulse
  `,
  spinner: `
    h-3 w-3 animate-spin
  `,
};
