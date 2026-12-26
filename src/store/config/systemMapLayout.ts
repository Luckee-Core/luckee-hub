import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SystemMapLayout } from '@/model';

type SystemMapLayoutState = {
  layout: SystemMapLayout;
  /** The map can only be rearranged once `ready`, so a failed load never overwrites the saved file. */
  status: 'loading' | 'ready' | 'failed';
  saveStatus: 'saved' | 'saving' | 'failed';
  error: string | null;
};

const initialState: SystemMapLayoutState = {
  layout: { positions: {}, labels: [], groups: [], plannedLinks: [], lineLabels: {}, structures: [] },
  status: 'loading',
  saveStatus: 'saved',
  error: null,
};

export const systemMapLayoutSlice = createSlice({
  name: 'systemMapLayout',
  initialState,
  reducers: {
    setLayout: (state, action: PayloadAction<SystemMapLayout>) => {
      state.layout = action.payload;
      state.status = 'ready';
      state.error = null;
    },
    setLoadFailed: (state, action: PayloadAction<string>) => {
      state.status = 'failed';
      state.error = action.payload;
    },
    patchLayout: (state, action: PayloadAction<Partial<SystemMapLayout>>) => {
      Object.assign(state.layout, action.payload);
    },
    markSaving: (state) => {
      state.saveStatus = 'saving';
    },
    markSaved: (state) => {
      state.saveStatus = 'saved';
      state.error = null;
    },
    setSaveFailed: (state, action: PayloadAction<string>) => {
      state.saveStatus = 'failed';
      state.error = action.payload;
    },
  },
});

export const SystemMapLayoutActions = systemMapLayoutSlice.actions;
export const systemMapLayoutReducer = systemMapLayoutSlice.reducer;
