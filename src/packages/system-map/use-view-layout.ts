import { useMemo } from 'react';
import type { SystemMapLayout } from '@/model';
import { useAppSelector } from '@/store';
import { getSystemMapViewLayout } from '@/utils/get-system-map-view-layout';

/** The layout of the view on screen. */
export const useViewLayout = (): SystemMapLayout => {
  const { layout } = useAppSelector((state) => state.systemMapLayout);
  const { viewId } = useAppSelector((state) => state.systemMapBuilder);
  return useMemo(() => getSystemMapViewLayout(layout, viewId), [layout, viewId]);
};
