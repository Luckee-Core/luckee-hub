import type { AddCodeControlSystemResult, CodeControlCatalogItem } from '@/model';
import { requestApi } from '@/api/_shared';
import { projectsApiBase } from '@/api/projects/config';

/**
 * List active Code Control software systems (via hub Express → main gateway), flagged when already in the hub.
 */
export const listCodeControlSystemsApi = () =>
  requestApi<CodeControlCatalogItem[]>(`${projectsApiBase}/api/code-control/software-systems`);

/**
 * Show a Code Control software system on the hub projects page.
 */
export const addCodeControlSystemApi = (softwareSystemId: string) =>
  requestApi<AddCodeControlSystemResult>(
    `${projectsApiBase}/api/code-control/software-systems/${softwareSystemId}/add`,
    { method: 'POST' },
  );
