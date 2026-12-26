import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** A structure being created (`id` null) or edited. */
export type SystemMapStructureDraft = { id: string | null; name: string; projectIds: string[] };

type SystemMapBuilderState = {
  /** `main`, `all` or a structure id. */
  viewId: string;
  /** A box on the map (tier + `:` + project id, or a fixed node id), or a whole project id. */
  selectedNodeId: string | null;
  /** Label, group or line whose text is being typed. */
  editingId: string | null;
  structureDraft: SystemMapStructureDraft | null;
};

const initialState: SystemMapBuilderState = {
  viewId: 'main',
  selectedNodeId: null,
  editingId: null,
  structureDraft: null,
};

export const systemMapBuilderSlice = createSlice({
  name: 'systemMapBuilder',
  initialState,
  reducers: {
    setView: (state, action: PayloadAction<string>) => {
      state.viewId = action.payload;
      state.selectedNodeId = null;
      state.structureDraft = null;
    },
    selectNode: (state, action: PayloadAction<string | null>) => {
      state.selectedNodeId = action.payload;
    },
    setEditing: (state, action: PayloadAction<string | null>) => {
      state.editingId = action.payload;
    },
    setStructureDraft: (state, action: PayloadAction<SystemMapStructureDraft | null>) => {
      state.structureDraft = action.payload;
    },
  },
});

export const SystemMapBuilderActions = systemMapBuilderSlice.actions;
export const systemMapBuilderReducer = systemMapBuilderSlice.reducer;
