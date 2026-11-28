import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { CodeControlCatalogItem } from '@/model';

type CodeControlSystemsState = Record<string, CodeControlCatalogItem>;

const initialState: CodeControlSystemsState = {};

export const codeControlSystemsSlice = createSlice({
  name: 'codeControlSystems',
  initialState,
  reducers: {
    setCodeControlSystems: (_state, action: PayloadAction<CodeControlCatalogItem[]>) =>
      Object.fromEntries(action.payload.map((item) => [item.softwareSystemId, item])),
  },
});

export const CodeControlSystemsActions = codeControlSystemsSlice.actions;
export const codeControlSystemsReducer = codeControlSystemsSlice.reducer;
