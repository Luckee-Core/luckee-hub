import { openChromeApi } from '@/api/projects';
import type { AppThunk } from '@/store/store';

export type OpenProjectChromeResult =
  | { status: 200; webUrl: string }
  | { status: 400 | 500; error: string };

/**
 * Open Chrome for a hooked-up project web URL.
 */
export const openProjectChromeThunk =
  (projectId: string): AppThunk<Promise<OpenProjectChromeResult>> =>
  async () => {
    console.log('🚀 [projects.openProjectChromeThunk] Opening website in Chrome', { projectId });
    const result = await openChromeApi(projectId);
    if (!result.success) {
      const error = result.error ?? 'Failed to open website';
      console.error('❌ [projects.openProjectChromeThunk] Open failed', {
        projectId,
        httpStatus: result.httpStatus,
        error,
      });
      return { status: result.httpStatus === 400 ? 400 : 500, error };
    }

    const webUrl = result.data?.webUrl ?? '';
    console.log('✅ [projects.openProjectChromeThunk] Website opened', { projectId, webUrl });
    return { status: 200, webUrl };
  };
