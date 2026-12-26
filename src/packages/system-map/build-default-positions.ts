import type { SystemMapPosition, SystemMapProject } from '@/model';
import { getProjectTiers } from './get-project-tiers';
import { isOldArrangement } from './is-old-arrangement';
import { NODE_IDS } from './map-nodes';
import type { ProjectTier } from './parse-part-id';
import { PART_SIZES } from './part-sizes';

/** Callers, gateways, dispatchers, storage: left to right, the way a call travels. */
const GATEWAY_X = 350;
const TIER_X: Record<ProjectTier, number> = { api: 0, dispatcher: 670, called: 940, storage: 940 };
/** Centres the narrower Hub and scheduler boxes over the API column. */
const CONTROL_X = (PART_SIZES.project.width - PART_SIZES.control.width) / 2;
const ROW_STEP = PART_SIZES.project.height + 10;
const SECTION_GAP = 40;

/** On the main gateway, then storage without a gateway, then API only. */
const rowRank = (project: SystemMapProject): number => {
  if (project.isRegistered) return 0;
  return getProjectTiers(project).includes('storage') ? 1 : 2;
};

/**
 * Where parts go until the user moves them: Hub, one row per project, the scheduler under the projects
 * that use a gateway, and API-only projects last. Once anything is saved, a project without a place is
 * added below the others, so nothing already placed ever shifts.
 */
export const buildDefaultPositions = (
  projects: SystemMapProject[],
  savedPositions: Record<string, SystemMapPosition>,
): Record<string, SystemMapPosition> => {
  const isOld = isOldArrangement(savedPositions);
  const saved = isOld ? {} : savedPositions;
  const oldY = (id: string): number =>
    isOld ? (savedPositions[`storage:${id}`] ?? savedPositions[`api:${id}`])?.y ?? Infinity : 0;
  const ordered = [...projects].sort((a, b) => {
    const [yA, yB] = [oldY(a.id), oldY(b.id)];
    return rowRank(a) - rowRank(b) || (yA === yB ? 0 : yA - yB) || a.name.localeCompare(b.name);
  });
  const withStorage = ordered.filter((project) => rowRank(project) < 2);
  const registeredHeight = Math.max(ordered.filter((project) => rowRank(project) === 0).length * ROW_STEP, 360);
  const schedulerY = Math.max(withStorage.length * ROW_STEP, registeredHeight) + SECTION_GAP;
  const topY = -(PART_SIZES.control.height + SECTION_GAP);

  const positions: Record<string, SystemMapPosition> = {
    [NODE_IDS.hub]: { x: CONTROL_X, y: topY },
    [NODE_IDS.coordinator]: { x: GATEWAY_X, y: topY },
    [NODE_IDS.scheduler]: { x: CONTROL_X, y: schedulerY },
    [NODE_IDS.mainGateway]: { x: GATEWAY_X, y: registeredHeight * 0.25 - PART_SIZES.gateway.height / 2 },
    [NODE_IDS.expressGateway]: { x: GATEWAY_X, y: registeredHeight * 0.8 - PART_SIZES.gateway.height / 2 },
  };

  const savedPlaces = Object.values(saved);
  const hasSaved = savedPlaces.length > 0;
  let storageRowY = 0;
  let apiOnlyY = schedulerY + PART_SIZES.control.height + SECTION_GAP;
  let addedY = hasSaved ? Math.max(...savedPlaces.map((place) => place.y)) + 2 * ROW_STEP : 0;
  for (const project of ordered) {
    const tiers = getProjectTiers(project);
    let y: number;
    if (hasSaved) {
      const place = saved[`api:${project.id}`] ?? saved[`dispatcher:${project.id}`] ?? saved[`storage:${project.id}`];
      y = place?.y ?? addedY;
      if (!place) addedY += ROW_STEP;
    } else if (tiers.includes('storage')) {
      y = storageRowY;
      storageRowY += ROW_STEP;
    } else {
      y = apiOnlyY;
      apiOnlyY += ROW_STEP;
    }
    for (const tier of tiers) positions[`${tier}:${project.id}`] = { x: TIER_X[tier], y };
  }
  return { ...positions, ...saved };
};
