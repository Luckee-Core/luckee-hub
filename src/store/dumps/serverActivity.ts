import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ActivityFreeze, ActivityOperation, ActivitySummaryData, ListActivityData } from '@/model';

const MAX_OPERATIONS = 1000;

type ServerActivityState = {
  operations: Record<string, ActivityOperation>;
  freezes: ActivityFreeze[];
  summary: ActivitySummaryData | null;
  runningCount: number;
  /** Server clock of the last answered poll; the next poll asks for changes since then. */
  lastServerNowMs: number;
  /** Browser clock of the last answered poll (shows "hub not answering for Xs"). */
  lastAnsweredAtMs: number | null;
  /** Browser clock when the oldest unanswered poll was sent; null while the hub answers. */
  unansweredSinceMs: number | null;
};

const initialState: ServerActivityState = {
  operations: {},
  freezes: [],
  summary: null,
  runningCount: 0,
  lastServerNowMs: 0,
  lastAnsweredAtMs: null,
  unansweredSinceMs: null,
};

export const serverActivitySlice = createSlice({
  name: 'serverActivity',
  initialState,
  reducers: {
    mergeActivity: (state, action: PayloadAction<ListActivityData>) => {
      const { operations, freezes, runningCount, serverNowMs } = action.payload;
      for (const op of operations) state.operations[op.id] = op;
      const ids = Object.keys(state.operations);
      if (ids.length > MAX_OPERATIONS) {
        ids
          .sort((a, b) => state.operations[a].startedAtMs - state.operations[b].startedAtMs)
          .slice(0, ids.length - MAX_OPERATIONS)
          .forEach((id) => {
            delete state.operations[id];
          });
      }
      const known = new Set(state.freezes.map((freeze) => freeze.id));
      state.freezes = [...state.freezes, ...freezes.filter((freeze) => !known.has(freeze.id))].slice(-500);
      state.runningCount = runningCount;
      state.lastServerNowMs = serverNowMs;
      state.lastAnsweredAtMs = Date.now();
      state.unansweredSinceMs = null;
    },
    markPollSent: (state) => {
      if (state.unansweredSinceMs === null) state.unansweredSinceMs = Date.now();
    },
    setSummary: (state, action: PayloadAction<ActivitySummaryData>) => {
      state.summary = action.payload;
    },
  },
});

export const ServerActivityActions = serverActivitySlice.actions;
export const serverActivityReducer = serverActivitySlice.reducer;
