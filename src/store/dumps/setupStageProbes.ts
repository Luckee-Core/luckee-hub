import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SetupStageProbe } from '@/model';

type SetupStageProbesState = Record<string, SetupStageProbe[]>;

const initialState: SetupStageProbesState = {};

export const setupStageProbesSlice = createSlice({
  name: 'setupStageProbes',
  initialState,
  reducers: {
    upsertSetupStageProbes: (state, action: PayloadAction<{ projectId: string; stages: SetupStageProbe[] }>) => {
      state[action.payload.projectId] = action.payload.stages;
    },
  },
});

export const SetupStageProbesActions = setupStageProbesSlice.actions;
export const setupStageProbesReducer = setupStageProbesSlice.reducer;
