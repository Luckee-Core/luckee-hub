import type { SystemMapData } from '@/model';
import { getAnsweringTiers } from './get-answering-tiers';

/**
 * Projects whose API answers calls that come in through a gateway. They get a second API box, after
 * their dispatcher, so an incoming call reads left to right instead of running back across the map.
 */
export const getCalledApiIds = (data: SystemMapData): string[] =>
  data.projects
    .filter(
      (project) =>
        project.hasDispatcher &&
        (data.links.some((link) => link.to === project.id && link.via !== 'direct' && getAnsweringTiers(link.endpoints).api) ||
          project.endpoints.items.some(
            (endpoint) => endpoint.appToApp && getAnsweringTiers([`${endpoint.method} ${endpoint.path}`]).api,
          )),
    )
    .map((project) => project.id);
