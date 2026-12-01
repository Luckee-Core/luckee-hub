import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ActivityKind } from '@/model';

export type ActivitySummaryWindow = 'hour' | 'day';

type ActivityBuilderState = {
  showBackground: boolean;
  slowOnly: boolean;
  failuresOnly: boolean;
  kind: ActivityKind | 'all';
  expandedRowId: string | null;
  summaryWindow: ActivitySummaryWindow;
};

const initialState: ActivityBuilderState = {
  showBackground: false,
  slowOnly: false,
  failuresOnly: false,
  kind: 'all',
  expandedRowId: null,
  summaryWindow: 'hour',
};

export const activityBuilderSlice = createSlice({
  name: 'activityBuilder',
  initialState,
  reducers: {
    setShowBackground: (state, action: PayloadAction<boolean>) => {
      state.showBackground = action.payload;
    },
    setSlowOnly: (state, action: PayloadAction<boolean>) => {
      state.slowOnly = action.payload;
    },
    setFailuresOnly: (state, action: PayloadAction<boolean>) => {
      state.failuresOnly = action.payload;
    },
    setKind: (state, action: PayloadAction<ActivityKind | 'all'>) => {
      state.kind = action.payload;
    },
    toggleExpandedRow: (state, action: PayloadAction<string>) => {
      state.expandedRowId = state.expandedRowId === action.payload ? null : action.payload;
    },
    setSummaryWindow: (state, action: PayloadAction<ActivitySummaryWindow>) => {
      state.summaryWindow = action.payload;
    },
  },
});

export const ActivityBuilderActions = activityBuilderSlice.actions;
export const activityBuilderReducer = activityBuilderSlice.reducer;
