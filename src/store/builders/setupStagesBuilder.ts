import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SetupHandoffTryResult, SetupJobStep, SetupStageId } from '@/model';

type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';
type RunStatus = 'idle' | 'running' | 'completed' | 'failed';

/** Setup tab state (web ADR 027): probe load, the running stage job, handoff load and the Try form. */
type SetupStagesBuilderState = {
  probeStatus: LoadStatus;
  probeError: string | null;
  runProjectId: string | null;
  runJobId: string | null;
  /** Stage being run, or 'all'. */
  runTarget: SetupStageId | 'all' | null;
  runStatus: RunStatus;
  runMessage: string | null;
  runSteps: SetupJobStep[];
  handoffStatus: LoadStatus;
  handoffError: string | null;
  tryMethod: string;
  tryPath: string;
  tryBody: string;
  tryStatus: LoadStatus;
  tryError: string | null;
  tryResult: SetupHandoffTryResult | null;
};

const initialState: SetupStagesBuilderState = {
  probeStatus: 'idle',
  probeError: null,
  runProjectId: null,
  runJobId: null,
  runTarget: null,
  runStatus: 'idle',
  runMessage: null,
  runSteps: [],
  handoffStatus: 'idle',
  handoffError: null,
  tryMethod: 'GET',
  tryPath: '',
  tryBody: '',
  tryStatus: 'idle',
  tryError: null,
  tryResult: null,
};

export const setupStagesBuilderSlice = createSlice({
  name: 'setupStagesBuilder',
  initialState,
  reducers: {
    setProbeStatus: (state, action: PayloadAction<{ status: LoadStatus; error?: string | null }>) => {
      state.probeStatus = action.payload.status;
      state.probeError = action.payload.error ?? null;
    },
    startRun: (state, action: PayloadAction<{ projectId: string; jobId: string; target: SetupStageId | 'all' }>) => {
      state.runProjectId = action.payload.projectId;
      state.runJobId = action.payload.jobId;
      state.runTarget = action.payload.target;
      state.runStatus = 'running';
      state.runMessage = null;
      state.runSteps = [];
    },
    setRunProgress: (state, action: PayloadAction<{ message: string | null; steps: SetupJobStep[] }>) => {
      state.runMessage = action.payload.message;
      if (action.payload.steps.length > 0) state.runSteps = action.payload.steps;
    },
    finishRun: (state, action: PayloadAction<{ status: 'completed' | 'failed'; message: string | null }>) => {
      state.runStatus = action.payload.status;
      state.runMessage = action.payload.message;
      state.runJobId = null;
    },
    setRunError: (state, action: PayloadAction<string>) => {
      state.runStatus = 'failed';
      state.runMessage = action.payload;
      state.runJobId = null;
    },
    setHandoffStatus: (state, action: PayloadAction<{ status: LoadStatus; error?: string | null }>) => {
      state.handoffStatus = action.payload.status;
      state.handoffError = action.payload.error ?? null;
    },
    setTryMethod: (state, action: PayloadAction<string>) => {
      state.tryMethod = action.payload;
    },
    setTryPath: (state, action: PayloadAction<string>) => {
      state.tryPath = action.payload;
    },
    setTryBody: (state, action: PayloadAction<string>) => {
      state.tryBody = action.payload;
    },
    setTryStatus: (state, action: PayloadAction<{ status: LoadStatus; error?: string | null; result?: SetupHandoffTryResult | null }>) => {
      state.tryStatus = action.payload.status;
      state.tryError = action.payload.error ?? null;
      if (action.payload.result !== undefined) state.tryResult = action.payload.result;
    },
    reset: () => initialState,
  },
});

export const SetupStagesBuilderActions = setupStagesBuilderSlice.actions;
export const setupStagesBuilderReducer = setupStagesBuilderSlice.reducer;
