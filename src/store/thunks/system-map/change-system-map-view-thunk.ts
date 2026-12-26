import type { SystemMapLayout } from '@/model';
import type { AppThunk } from '@/store/store';
import { getSystemMapViewLayout } from '@/utils/get-system-map-view-layout';
import { changeSystemMapLayoutThunk } from './change-system-map-layout-thunk';

/** Changes the view on screen. In a structure, positions, labels and groups are its own; the rest is shared. */
export const changeSystemMapViewThunk =
  (change: (layout: SystemMapLayout) => Partial<SystemMapLayout>): AppThunk<Promise<200 | 500>> =>
  async (dispatch, getState) => {
    const { viewId } = getState().systemMapBuilder;
    return dispatch(
      changeSystemMapLayoutThunk((layout) => {
        const patch = change(getSystemMapViewLayout(layout, viewId));
        if (!layout.structures.some((row) => row.id === viewId)) return patch;
        const { positions, labels, groups, ...shared } = patch;
        return {
          ...shared,
          structures: layout.structures.map((row) =>
            row.id === viewId
              ? {
                  ...row,
                  positions: positions ?? row.positions,
                  labels: labels ?? row.labels,
                  groups: groups ?? row.groups,
                }
              : row,
          ),
        };
      }),
    );
  };
