import type { SystemMapProject } from '@/model';
import { NODE_NAMES } from './map-nodes';
import { parsePartId } from './parse-part-id';

/** Display name of a project, one of its tiers, or a fixed node. */
export const getNodeName = (id: string, projects: SystemMapProject[]): string => {
  const { ownerId, tier } = parsePartId(id);
  const name = NODE_NAMES[ownerId] ?? projects.find((project) => project.id === ownerId)?.name ?? ownerId;
  if (!tier) return name;
  return `${name} ${tier === 'api' || tier === 'called' ? 'API' : tier}`;
};
