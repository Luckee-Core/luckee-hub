import type { SystemMapLayout } from '@/model';

/** The layout as one view shows it: a structure's own arrangement, or the shared one for Main and All. */
export const getSystemMapViewLayout = (layout: SystemMapLayout, viewId: string): SystemMapLayout => {
  const structure = layout.structures.find((row) => row.id === viewId);
  if (!structure) return layout;
  const { positions, labels, groups } = structure;
  return { ...layout, positions, labels, groups };
};
