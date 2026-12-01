import type { ActivityTrigger } from '@/model';
import { createOpId, recordRequestEnd, recordRequestStart } from '@/utils/activity';
import type { ApiResult } from './types';
import { parseApiJson } from './parse-api-json';

export type RequestMeta = {
  /** Who triggered the call, for the Activity page (default `user`). Background polls pass `poll`. */
  trigger?: ActivityTrigger;
};

const pathOf = (url: string): string => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

/**
 * Sole transport entry point for browser-side API calls. Never throws.
 * Every call gets an operation id (`x-hub-op-id`) so its browser timing and hub Express's step
 * breakdown join into one Activity row (ADR 026). The Activity page's own polling is not recorded.
 */
export const requestApi = async <T>(
  url: string,
  init?: RequestInit,
  meta: RequestMeta = {},
): Promise<ApiResult<T>> => {
  const path = pathOf(url);
  const tracked = !path.startsWith('/api/activity');
  const opId = createOpId();
  const trigger = meta.trigger ?? 'user';
  const method = (init?.method ?? 'GET').toUpperCase();

  let requestInit = init;
  if (tracked) {
    const headers = new Headers(init?.headers);
    headers.set('x-hub-op-id', opId);
    headers.set('x-hub-trigger', trigger);
    requestInit = { ...init, headers };
    recordRequestStart({ id: opId, method, path, trigger });
  }

  try {
    const res = await fetch(url, requestInit);
    const parsed = await parseApiJson<T>(res, url);
    if (tracked) recordRequestEnd(opId, res.status, res.ok && parsed.success !== false);
    return { ...parsed, httpStatus: res.status };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (tracked) recordRequestEnd(opId, 0, false);
    return {
      success: false,
      error: `Network error: ${message}`,
      httpStatus: 0,
    };
  }
};
