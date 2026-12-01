import type { ActivityKind, ActivityTrigger } from '@/model';

export const KIND_LABELS: Record<ActivityKind, string> = {
  'load-servers': 'Load servers',
  'check-server': 'Check server',
  'terminal-sync': 'Terminal sync',
  'terminal-list': 'Terminal list',
  'terminal-kill': 'Kill terminal',
  start: 'Start',
  stop: 'Stop',
  restart: 'Restart',
  'start-storage': 'Start storage',
  'stop-storage': 'Stop storage',
  launch: 'Launch',
  setup: 'Set up',
  'job-status': 'Job status',
  metrics: 'System metrics',
  import: 'Import',
  config: 'Hub config',
  'open-app': 'Open app',
  other: 'Other',
};

export const TRIGGER_LABELS: Record<ActivityTrigger, string> = {
  user: 'You',
  'page-load': 'Page load',
  poll: 'Background',
  job: 'Background job',
};
