import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

type CodeControlImportBuilderState = {
  modalOpen: boolean;
  loadStatus: LoadStatus;
  error: string | null;
  /** Software system id being imported right now. */
  importingId: string | null;
  message: string | null;
};

const initialState: CodeControlImportBuilderState = {
  modalOpen: false,
  loadStatus: 'idle',
  error: null,
  importingId: null,
  message: null,
};

export const codeControlImportBuilderSlice = createSlice({
  name: 'codeControlImportBuilder',
  initialState,
  reducers: {
    setModalOpen: (state, action: PayloadAction<boolean>) => {
      state.modalOpen = action.payload;
      if (!action.payload) {
        state.error = null;
        state.message = null;
      }
    },
    setLoadStatus: (state, action: PayloadAction<LoadStatus>) => {
      state.loadStatus = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      if (action.payload) state.message = null;
    },
    setImportingId: (state, action: PayloadAction<string | null>) => {
      state.importingId = action.payload;
    },
    setMessage: (state, action: PayloadAction<string | null>) => {
      state.message = action.payload;
      if (action.payload) state.error = null;
    },
  },
});

export const CodeControlImportBuilderActions = codeControlImportBuilderSlice.actions;
export const codeControlImportBuilderReducer = codeControlImportBuilderSlice.reducer;
