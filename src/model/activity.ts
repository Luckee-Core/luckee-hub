/** Mirrors luckee-hub-express-server `utils/activity/types.ts` (ADR 026 web / ADR 037 server). */
export type ActivityKind =
  | 'load-servers'
  | 'check-server'
  | 'terminal-sync'
  | 'terminal-list'
  | 'terminal-kill'
  | 'start'
  | 'stop'
  | 'restart'
  | 'start-storage'
  | 'stop-storage'
  | 'launch'
  | 'setup'
  | 'job-status'
  | 'metrics'
  | 'import'
  | 'config'
  | 'open-app'
  | 'other';

export type ActivityTrigger = 'user' | 'page-load' | 'poll' | 'job';

export type ActivityStatus = 'running' | 'ok' | 'failed';

export type ActivityStep = {
  name: string;
  kind: 'exec' | 'http' | 'wait' | 'phase';
  detail?: string;
  startOffsetMs: number;
  durationMs: number;
  blocking: boolean;
  ok: boolean;
};

export type ActivityStepSummary = {
  name: string;
  count: number;
  totalMs: number;
  maxMs: number;
  blocking: boolean;
};

export type ActivityOperation = {
  id: string;
  kind: ActivityKind;
  label: string;
  method: string;
  path: string;
  projectId: string | null;
  trigger: ActivityTrigger;
  parentId: string | null;
  startedAt: string;
  startedAtMs: number;
  endedAt: string | null;
  durationMs: number | null;
  status: ActivityStatus;
  httpStatus: number | null;
  error: string | null;
  steps: ActivityStep[];
  stepSummary: ActivityStepSummary[];
  stepCount: number;
  blockingMs: number;
  maxFreezeMs: number;
  concurrentOps: number;
  updatedAtMs: number;
};

export type ActivityFreeze = {
  id: string;
  at: string;
  atMs: number;
  durationMs: number;
  opIds: string[];
  cause: string | null;
};

export type ListActivityData = {
  operations: ActivityOperation[];
  freezes: ActivityFreeze[];
  runningCount: number;
  serverNowMs: number;
};

export type ActivityKindSummary = {
  kind: ActivityKind;
  count: number;
  failures: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
  pollCount: number;
};

export type ActivitySummaryData = {
  windowMs: number;
  kinds: ActivityKindSummary[];
  freezeCount: number;
  freezeTotalMs: number;
  longestFreezeMs: number;
};

/** One API call as the browser saw it: covers time the hub spent unable to even accept the request. */
export type ClientRequestRecord = {
  id: string;
  method: string;
  path: string;
  trigger: ActivityTrigger;
  startedAtMs: number;
  endedAtMs: number | null;
  httpStatus: number | null;
  ok: boolean | null;
};

/** A click, timed until the UI showed its result (e.g. Start → server shows as running). */
export type UserActionRecord = {
  id: string;
  kind: ActivityKind;
  label: string;
  projectId: string | null;
  startedAtMs: number;
  endedAtMs: number | null;
  ok: boolean | null;
};
