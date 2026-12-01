import type { ActivityKind, ActivityTrigger, ClientRequestRecord, UserActionRecord } from '@/model';

const MAX_RECORDS = 500;

/**
 * Browser-side Activity layer (ADR 026). Lives outside Redux so the API transport can record without an
 * import cycle, and so it keeps working while hub Express is frozen: in-flight requests keep ticking here
 * even when the server can't answer `/api/activity`.
 */
const requests = new Map<string, ClientRequestRecord>();
const actions = new Map<string, UserActionRecord>();
/** `${kind}:${projectId}` → open action id, for actions that end in a different thunk than they start. */
const openActionKeys = new Map<string, string>();
const listeners = new Set<() => void>();

let version = 0;
let notifyScheduled = false;

const notify = (): void => {
  version += 1;
  if (notifyScheduled) return;
  notifyScheduled = true;
  queueMicrotask(() => {
    notifyScheduled = false;
    for (const listener of listeners) listener();
  });
};

const trim = <T>(map: Map<string, T>): void => {
  while (map.size > MAX_RECORDS) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
};

export const createOpId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const recordRequestStart = (input: {
  id: string;
  method: string;
  path: string;
  trigger: ActivityTrigger;
}): void => {
  requests.set(input.id, { ...input, startedAtMs: Date.now(), endedAtMs: null, httpStatus: null, ok: null });
  trim(requests);
  notify();
};

export const recordRequestEnd = (id: string, httpStatus: number, ok: boolean): void => {
  const record = requests.get(id);
  if (!record) return;
  requests.set(id, { ...record, endedAtMs: Date.now(), httpStatus, ok });
  notify();
};

const actionKey = (kind: ActivityKind, projectId: string | null): string => `${kind}:${projectId ?? ''}`;

/** Start timing a click. Ends with `endUserAction(kind, projectId, ok)` once the UI shows the result. */
export const beginUserAction = (kind: ActivityKind, label: string, projectId: string | null = null): void => {
  const id = createOpId();
  actions.set(id, { id, kind, label, projectId, startedAtMs: Date.now(), endedAtMs: null, ok: null });
  openActionKeys.set(actionKey(kind, projectId), id);
  trim(actions);
  notify();
};

export const endUserAction = (kind: ActivityKind, projectId: string | null, ok: boolean): void => {
  const key = actionKey(kind, projectId);
  const id = openActionKeys.get(key);
  if (!id) return;
  openActionKeys.delete(key);
  const record = actions.get(id);
  if (!record || record.endedAtMs !== null) return;
  actions.set(id, { ...record, endedAtMs: Date.now(), ok });
  notify();
};

/** Times `run` as a user action; HTTP-style status 200 counts as success. */
export const trackUserAction = async <T extends number>(
  kind: ActivityKind,
  label: string,
  projectId: string | null,
  run: () => Promise<T>,
): Promise<T> => {
  beginUserAction(kind, label, projectId);
  try {
    const status = await run();
    endUserAction(kind, projectId, status === 200);
    return status;
  } catch (error) {
    endUserAction(kind, projectId, false);
    throw error;
  }
};

export type ClientActivitySnapshot = {
  version: number;
  requests: ClientRequestRecord[];
  actions: UserActionRecord[];
};

let cachedSnapshot: ClientActivitySnapshot = { version: -1, requests: [], actions: [] };

/** Stable between changes, for `useSyncExternalStore`. */
export const getClientActivitySnapshot = (): ClientActivitySnapshot => {
  if (cachedSnapshot.version !== version) {
    cachedSnapshot = { version, requests: [...requests.values()], actions: [...actions.values()] };
  }
  return cachedSnapshot;
};

export const subscribeClientActivity = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
