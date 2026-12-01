'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useAppDispatch } from '@/store';
import { openProjectChromeThunk } from '@/store/thunks/projects';

export type OpenChromeState = 'idle' | 'opening' | 'opened' | 'error';

const RESET_MS = { success: 2500, error: 5000 };

/**
 * Open a project's website in Chrome with pending/success/error feedback state.
 */
export const useOpenChrome = (projectId: string) => {
  const dispatch = useAppDispatch();
  const [state, setState] = useState<OpenChromeState>('idle');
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
      console.log('⏭️ [projects.useOpenChrome] Ignoring click while opening', { projectId });
      return;
    }
    console.log('🖱️ [projects.useOpenChrome] Website button pressed', { projectId });
    setState('opening');
    setMessage('Opening website…');

    const result = await dispatch(openProjectChromeThunk(projectId));
    if (result.status === 200) {
      console.log('✅ [projects.useOpenChrome] Feedback state', {
        projectId,
        state: 'opened',
        webUrl: result.webUrl,
      });
      setState('opened');
      setMessage(result.webUrl ? `Opened ${result.webUrl}` : 'Website opened');
      scheduleReset(RESET_MS.success);
      return;
    }

    console.log('❌ [projects.useOpenChrome] Feedback state', {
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
