import type { SystemMapProject } from '@/model';
import type { ProjectTier } from './parse-part-id';

/** Which boxes a project has. Apps outside Hub have no known repos and are called directly, so they count as an API. */
export const getProjectTiers = (project: SystemMapProject): ProjectTier[] => {
  const hasStorage = project.hasDispatcher || project.repos.some((repo) => repo.role === 'storage');
  const hasApi = !hasStorage || project.repos.some((repo) => repo.role === 'express');
  return [
    ...(hasApi ? (['api'] as const) : []),
    ...(project.hasDispatcher ? (['dispatcher'] as const) : []),
    ...(hasStorage ? (['storage'] as const) : []),
  ];
};
