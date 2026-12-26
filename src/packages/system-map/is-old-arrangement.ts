import type { SystemMapPosition } from '@/model';

/**
 * A layout with project boxes but no dispatcher box is from before dispatchers had their own column.
 * Only its row order is still used; the next move saves the current arrangement.
 */
export const isOldArrangement = (saved: Record<string, SystemMapPosition>): boolean => {
  const ids = Object.keys(saved);
  return ids.some((id) => id.startsWith('storage:')) && !ids.some((id) => id.startsWith('dispatcher:'));
};
