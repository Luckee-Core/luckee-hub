import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SystemMapData } from '@/model';

type SystemMapState = {
  data: SystemMapData | null;
  isLoading: boolean;
  error: string | null;
};

const initialState: SystemMapState = { data: null, isLoading: false, error: null };

export const systemMapSlice = createSlice({
  name: 'systemMap',
  initialState,
  reducers: {
    markLoading: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setSystemMap: (state, action: PayloadAction<SystemMapData>) => {
      state.data = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    /** Keeps the last map on screen next to the error. */
    setError: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

export const SystemMapActions = systemMapSlice.actions;
export const systemMapReducer = systemMapSlice.reducer;
