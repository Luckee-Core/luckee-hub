import type { SystemMapLayout, SystemMapPosition } from '@/model';

/**
 * Saves moved nodes. The first move also saves every other box, so later status changes or new
 * projects cannot shuffle the default arrangement under the user.
 */
export const moveNodes = (
  layout: SystemMapLayout,
  positions: Record<string, SystemMapPosition>,
  moved: Record<string, SystemMapPosition>,
): Partial<SystemMapLayout> => {
  const move = <T extends SystemMapPosition & { id: string }>(row: T): T =>
    moved[row.id] ? { ...row, x: moved[row.id].x, y: moved[row.id].y } : row;
  return {
    positions: Object.fromEntries(Object.entries(positions).map(([id, place]) => [id, moved[id] ?? place])),
    labels: layout.labels.map(move),
    groups: layout.groups.map(move),
  };
};
