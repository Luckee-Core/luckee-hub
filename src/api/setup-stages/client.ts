import type { SetupHandoff, SetupHandoffTryResult, SetupStageId, SetupStageProbe } from '@/model';
import { requestApi } from '@/api/_shared';
import type { RequestMeta } from '@/api/_shared';
import { projectsApiBase } from '@/api/projects/config';

/**
 * Probe every setup stage for a project (hub-express ADR 040). Read-only.
 */
export const getSetupStagesApi = (projectId: string, meta?: RequestMeta) =>
  requestApi<{ stages: SetupStageProbe[] }>(`${projectsApiBase}/api/projects/${projectId}/setup-stages`, undefined, meta);

/**
 * Start a setup job for every runnable stage, or just `stages`. Poll with getJobApi.
 */
export const runSetupStagesApi = (projectId: string, stages?: SetupStageId[]) =>
  requestApi<{ jobId: string }>(`${projectsApiBase}/api/projects/${projectId}/setup-stages/run`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(stages ? { stages } : {}),
  });

/**
 * How to call the project from another device (base URL, header, endpoints, sample curls).
 */
export const getSetupHandoffApi = (projectId: string) =>
  requestApi<SetupHandoff>(`${projectsApiBase}/api/projects/${projectId}/setup-handoff`);

/**
 * Send one opt-in call to an exposed endpoint through the main gateway, as the laptop would.
 */
export const trySetupHandoffEndpointApi = (
  projectId: string,
  input: { method: string; path: string; body?: unknown },
) =>
  requestApi<SetupHandoffTryResult>(`${projectsApiBase}/api/projects/${projectId}/setup-handoff/try`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
