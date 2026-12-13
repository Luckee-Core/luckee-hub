import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SetupHandoff } from '@/model';

type SetupHandoffsState = Record<string, SetupHandoff>;

const initialState: SetupHandoffsState = {};

export const setupHandoffsSlice = createSlice({
  name: 'setupHandoffs',
  initialState,
  reducers: {
    upsertSetupHandoff: (state, action: PayloadAction<SetupHandoff>) => {
      state[action.payload.projectId] = action.payload;
    },
  },
});

export const SetupHandoffsActions = setupHandoffsSlice.actions;
export const setupHandoffsReducer = setupHandoffsSlice.reducer;
