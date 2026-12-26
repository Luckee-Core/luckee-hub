import { requestApi } from '@/api/_shared';
import type { SystemMapData, SystemMapLayout } from '@/model';
import { systemMapApiBase } from './config';

/** Every moving part, the links between them, and exposed endpoints. Read-only on the server. */
export const getSystemMapApi = () => requestApi<SystemMapData>(`${systemMapApiBase}/api/system-map`);

/** Where the user put things, plus their labels, groups and planned lines. */
export const getSystemMapLayoutApi = () => requestApi<SystemMapLayout>(`${systemMapApiBase}/api/system-map/layout`);

/** Replaces the whole saved arrangement. */
export const putSystemMapLayoutApi = (layout: SystemMapLayout) =>
  requestApi<SystemMapLayout>(`${systemMapApiBase}/api/system-map/layout`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(layout),
  });
