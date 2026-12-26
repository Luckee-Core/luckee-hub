import { ACTIVITY_PATH, PROJECTS_PATH, SETTINGS_PATH, SYSTEM_MAP_PATH } from '@/config/routes';

export type NavigationRoute = {
  name: string;
  href: string;
};

/**
 * Flat sidebar nav links for breadcrumb resolution.
 */
export const getNavigationLinks = (): NavigationRoute[] => [
  { name: 'Projects', href: PROJECTS_PATH },
  { name: 'System Map', href: SYSTEM_MAP_PATH },
  { name: 'Activity', href: ACTIVITY_PATH },
  { name: 'Settings', href: SETTINGS_PATH },
];
