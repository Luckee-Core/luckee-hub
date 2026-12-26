import type { SystemMapPosition } from '@/model';
import { PART_SIZES } from './part-sizes';

const ROW_STEP = PART_SIZES.project.height + 10;

/**
 * Makes room for API boxes that have no place yet: each goes where its storage was, the storage moves
 * one row down, and so does everything below. The rest of the arrangement keeps its shape.
 */
export const insertCalledApis = (
  positions: Record<string, SystemMapPosition>,
  calledApiIds: string[],
): Record<string, SystemMapPosition> => {
  let result = positions;
  for (const id of calledApiIds) {
    const place = result[`storage:${id}`];
    if (!place || result[`called:${id}`]) continue;
    const besides = [`api:${id}`, `dispatcher:${id}`];
    const shiftOf = (partId: string, y: number): number => {
      if (partId === `storage:${id}` || y > place.y + ROW_STEP / 2) return ROW_STEP;
      return besides.includes(partId) && Math.abs(y - place.y) <= ROW_STEP / 2 ? ROW_STEP / 2 : 0;
    };
    result = Object.fromEntries(
      Object.entries(result).map(([partId, { x, y }]) => [partId, { x, y: y + shiftOf(partId, y) }]),
    );
    result[`called:${id}`] = place;
  }
  return result;
};
