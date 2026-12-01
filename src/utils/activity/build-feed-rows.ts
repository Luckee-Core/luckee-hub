import type {
  ActivityKind,
  ActivityOperation,
  ActivityTrigger,
  ClientRequestRecord,
  UserActionRecord,
} from '@/model';
import { classifyClientPath } from './classify-client-path';

export type FeedRowStatus = 'running' | 'waiting' | 'ok' | 'failed';

export type FeedRow = {
  id: string;
  /** `server`: hub reported it (maybe with browser timing); `browser`: hub hasn't reported it yet; `action`: your click. */
  source: 'server' | 'browser' | 'action';
  kind: ActivityKind;
  label: string;
  projectId: string | null;
  trigger: ActivityTrigger;
  startedAtMs: number;
  endedAtMs: number | null;
  status: FeedRowStatus;
  httpStatus: number | null;
  error: string | null;
  /** Browser view: request sent → answer received. */
  clientDurationMs: number | null;
  /** Time the request sat waiting before the hub could even start it (hub frozen / busy). */
  queuedMs: number | null;
  op: ActivityOperation | null;
};

/** Merge hub operations, browser requests and clicks into one newest-first feed. */
export const buildFeedRows = (
  operations: ActivityOperation[],
  requests: ClientRequestRecord[],
  actions: UserActionRecord[],
): FeedRow[] => {
  const rows: FeedRow[] = [];
  const opsById = new Map(operations.map((op) => [op.id, op]));
  const joined = new Set<string>();

  for (const request of requests) {
    const op = opsById.get(request.id);
    const clientDurationMs = request.endedAtMs !== null ? request.endedAtMs - request.startedAtMs : null;
    if (op) {
      joined.add(op.id);
      const queuedMs = Math.max(0, op.startedAtMs - request.startedAtMs);
      rows.push({
        id: op.id,
        source: 'server',
        kind: op.kind,
        label: op.label,
        projectId: op.projectId,
        trigger: op.trigger,
        startedAtMs: request.startedAtMs,
        endedAtMs: request.endedAtMs ?? (op.endedAt ? Date.parse(op.endedAt) : null),
        status: op.status === 'running' ? 'running' : op.status,
        httpStatus: op.httpStatus ?? request.httpStatus,
        error: op.error,
        clientDurationMs,
        queuedMs,
        op,
      });
      continue;
    }
    const { kind, label, projectId } = classifyClientPath(request.method, request.path);
    rows.push({
      id: request.id,
      source: 'browser',
      kind,
      label,
      projectId,
      trigger: request.trigger,
      startedAtMs: request.startedAtMs,
      endedAtMs: request.endedAtMs,
      status: request.endedAtMs === null ? 'waiting' : request.ok ? 'ok' : 'failed',
      httpStatus: request.httpStatus,
      error: request.endedAtMs !== null && !request.ok ? `HTTP ${request.httpStatus ?? 0}` : null,
      clientDurationMs,
      queuedMs: null,
      op: null,
    });
  }

  for (const op of operations) {
    if (joined.has(op.id)) continue;
    rows.push({
      id: op.id,
      source: 'server',
      kind: op.kind,
      label: op.label,
      projectId: op.projectId,
      trigger: op.trigger,
      startedAtMs: op.startedAtMs,
      endedAtMs: op.endedAt ? Date.parse(op.endedAt) : null,
      status: op.status === 'running' ? 'running' : op.status,
      httpStatus: op.httpStatus,
      error: op.error,
      clientDurationMs: null,
      queuedMs: null,
      op,
    });
  }

  for (const action of actions) {
    rows.push({
      id: action.id,
      source: 'action',
      kind: action.kind,
      label: `You: ${action.label}`,
      projectId: action.projectId,
      trigger: 'user',
      startedAtMs: action.startedAtMs,
      endedAtMs: action.endedAtMs,
      status: action.endedAtMs === null ? 'running' : action.ok ? 'ok' : 'failed',
      httpStatus: null,
      error: null,
      clientDurationMs: null,
      queuedMs: null,
      op: null,
    });
  }

  return rows.sort((a, b) => b.startedAtMs - a.startedAtMs);
};

/** Live duration for running rows; final duration otherwise. Prefers what the browser saw. */
export const rowDurationMs = (row: FeedRow, nowMs: number): number => {
  if (row.endedAtMs !== null) return row.endedAtMs - row.startedAtMs;
  return nowMs - row.startedAtMs;
};

export const SLOW_MS = 2000;
export const VERY_SLOW_MS = 10_000;

export const formatDuration = (ms: number): string => {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`;
};
