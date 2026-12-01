import { openCursorApi } from '@/api/projects';
import type { AppThunk } from '@/store/store';

export type OpenProjectCursorResult =
  | { status: 200; createdWorkspace: boolean; workspaceFile: string }
  | { status: 400 | 500; error: string };

/**
 * Open Cursor workspace for a hooked-up project.
 * The server creates the `.code-workspace` file first when none exists.
 */
export const openProjectCursorThunk =
  (projectId: string): AppThunk<Promise<OpenProjectCursorResult>> =>
  async () => {
    console.log('🚀 [projects.openProjectCursorThunk] Opening Cursor', { projectId });
    const result = await openCursorApi(projectId);
    if (!result.success) {
      const error = result.error ?? 'Failed to open Cursor';
      console.error('❌ [projects.openProjectCursorThunk] Open failed', {
        projectId,
        httpStatus: result.httpStatus,
        error,
      });
      return { status: result.httpStatus === 400 ? 400 : 500, error };
    }

    const createdWorkspace = result.data?.createdWorkspace ?? false;
    const workspaceFile = result.data?.workspaceFile ?? '';
    console.log('✅ [projects.openProjectCursorThunk] Cursor opened', {
      projectId,
      workspaceFile,
      createdWorkspace,
    });
    return { status: 200, createdWorkspace, workspaceFile };
  };
