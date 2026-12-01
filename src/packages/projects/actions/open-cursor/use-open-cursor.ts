'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useAppDispatch } from '@/store';
import { openProjectCursorThunk } from '@/store/thunks/projects';

export type OpenCursorState = 'idle' | 'opening' | 'opened' | 'created' | 'error';

const RESET_MS = { success: 2500, error: 5000 };

/**
 * Open a project in Cursor with pending/success/error feedback state.
 */
export const useOpenCursor = (projectId: string) => {
  const dispatch = useAppDispatch();
  const [state, setState] = useState<OpenCursorState>('idle');
  const [message, setMessage] = useState<string>('');
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) {
        clearTimeout(resetTimer.current);
      }
    },
    [],
  );

  const scheduleReset = (ms: number) => {
    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
    }
    resetTimer.current = setTimeout(() => {
      setState('idle');
      setMessage('');
    }, ms);
  };

  const open = useCallback(async () => {
    if (state === 'opening') {
      console.log('⏭️ [projects.useOpenCursor] Ignoring click while opening', { projectId });
      return;
    }
    console.log('🖱️ [projects.useOpenCursor] Cursor button pressed', { projectId });
    setState('opening');
    setMessage('Opening Cursor…');

    const result = await dispatch(openProjectCursorThunk(projectId));
    if (result.status === 200) {
      const next = result.createdWorkspace ? 'created' : 'opened';
      console.log('✅ [projects.useOpenCursor] Feedback state', { projectId, state: next });
      setState(next);
      setMessage(result.createdWorkspace ? 'Workspace created · Cursor opened' : 'Cursor opened');
      scheduleReset(RESET_MS.success);
      return;
    }

    console.log('❌ [projects.useOpenCursor] Feedback state', {
      projectId,
      state: 'error',
      error: result.error,
    });
    setState('error');
    setMessage(result.error);
    scheduleReset(RESET_MS.error);
  }, [dispatch, projectId, state]);

  return { state, message, open };
};
