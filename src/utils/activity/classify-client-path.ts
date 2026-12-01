import type { ActivityKind } from '@/model';

type Rule = { method: string; pattern: RegExp; kind: ActivityKind; verb: string };

/** Browser-side mirror of hub Express `classify-route.ts`, for rows the hub has not reported yet. */
const RULES: Rule[] = [
  { method: 'GET', pattern: /^\/api\/projects\/?$/, kind: 'load-servers', verb: 'Load servers' },
  { method: 'GET', pattern: /^\/api\/projects\/([^/]+)\/runtime$/, kind: 'check-server', verb: 'Check' },
  { method: 'POST', pattern: /^\/api\/terminals\/sync$/, kind: 'terminal-sync', verb: 'Terminal sync (full)' },
  { method: 'GET', pattern: /^\/api\/terminals\/?$/, kind: 'terminal-list', verb: 'Terminal list' },
  { method: 'POST', pattern: /^\/api\/launcher\/projects\/([^/]+)\/run$/, kind: 'start', verb: 'Start' },
  { method: 'POST', pattern: /^\/api\/launcher\/projects\/([^/]+)\/close$/, kind: 'stop', verb: 'Stop' },
  {
    method: 'POST',
    pattern: /^\/api\/launcher\/projects\/([^/]+)\/run-storage-express$/,
    kind: 'start-storage',
    verb: 'Start storage',
  },
  {
    method: 'POST',
    pattern: /^\/api\/launcher\/projects\/([^/]+)\/close-storage-express$/,
    kind: 'stop-storage',
    verb: 'Stop storage',
  },
  {
    method: 'POST',
    pattern: /^\/api\/launcher\/projects\/([^/]+)\/restart-storage-express$/,
    kind: 'restart',
    verb: 'Restart storage',
  },
  { method: 'GET', pattern: /^\/api\/launcher\/jobs\/[^/]+$/, kind: 'job-status', verb: 'Job status' },
  { method: 'GET', pattern: /^\/api\/system-metrics\/?$/, kind: 'metrics', verb: 'System metrics' },
];

export const classifyClientPath = (
  method: string,
  path: string,
): { kind: ActivityKind; label: string; projectId: string | null } => {
  for (const rule of RULES) {
    if (rule.method !== method) continue;
    const match = rule.pattern.exec(path);
    if (!match) continue;
    const projectId = match[1] ?? null;
    return { kind: rule.kind, label: projectId ? `${rule.verb} ${projectId}` : rule.verb, projectId };
  }
  return { kind: 'other', label: `${method} ${path}`, projectId: null };
};
