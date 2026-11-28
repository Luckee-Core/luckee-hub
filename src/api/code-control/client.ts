import type { CodeControlCatalogItem, ImportCodeControlSystemResult } from '@/model';
import { requestApi } from '@/api/_shared';
import { projectsApiBase } from '@/api/projects/config';

/**
 * List Code Control software systems (via hub Express → main gateway), flagged when already in the hub.
 */
export const listCodeControlSystemsApi = () =>
  requestApi<CodeControlCatalogItem[]>(`${projectsApiBase}/api/code-control/software-systems`);

/**
 * Add a Code Control software system to the hub catalog, or refresh it if it is already there.
 */
export const importCodeControlSystemApi = (softwareSystemId: string) =>
  requestApi<ImportCodeControlSystemResult>(
    `${projectsApiBase}/api/code-control/software-systems/${softwareSystemId}/import`,
    { method: 'POST' },
  );
