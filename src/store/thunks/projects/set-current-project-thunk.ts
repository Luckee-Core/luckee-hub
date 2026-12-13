import type { AppThunk } from '@/store/store';
import { CurrentProjectActions } from '@/store/current/currentProject';
import { BreadcrumbBuilderActions } from '@/store/builders/breadcrumbBuilder';
import { ProjectsBuilderActions } from '@/store/builders/projectsBuilder';
import { ProjectDetailBuilderActions } from '@/store/builders/projectDetailBuilder';
import { DETAIL_PROJECT_SESSION_KEY, PROJECTS_PATH } from '@/config';
import { probeLocalDatabaseThunk } from './local-database-thunk';
import { probeSupabaseConfigThunk } from './supabase-config-thunk';
import { probeDataPlaneThunk } from './data-plane-thunk';
import { probeExpressRepoEnvForProjectThunk } from './project-env-thunk';
import { loadProjectOverviewThunk } from './project-overview-thunk';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';
import { loadSetupHandoffThunk, probeSetupStagesThunk } from '@/store/thunks/setup-stages';

/**
 * Hydrate `currentProject` and probe data needed for repo cards.
 */
export const setCurrentProjectThunk =
  (projectId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    const project = getState().projects[projectId];
    if (!project) {
      return 400;
    }

    dispatch(CurrentProjectActions.setCurrentProject(project));

    try {
      sessionStorage.setItem(DETAIL_PROJECT_SESSION_KEY, projectId);
    } catch {
      // ignore
    }

    dispatch(
      BreadcrumbBuilderActions.setTrail({
        base: { label: 'Projects', href: PROJECTS_PATH },
        segments: [{ kind: 'plainText', label: project.name }],
      }),
    );

    dispatch(ProjectsBuilderActions.resetLocalDatabaseState());
    dispatch(ProjectsBuilderActions.resetSupabaseState());
    dispatch(ProjectDetailBuilderActions.reset());
    dispatch(SetupStagesBuilderActions.reset());

    // Always refetch so edits to data/project-overviews/<id>.json show up; the last copy stays visible meanwhile.
    void dispatch(loadProjectOverviewThunk(projectId));

    // Setup tab (web ADR 027): stage probes, and the laptop handoff for dispatcher projects.
    void (async () => {
      await dispatch(probeSetupStagesThunk(projectId));
      const hasDispatcher = getState().projectRepos.some((r) => r.projectId === projectId && r.role === 'dispatcher');
      if (hasDispatcher) await dispatch(loadSetupHandoffThunk(projectId));
    })();

    if (project.localDatabaseSupported) {
      void dispatch(probeLocalDatabaseThunk(projectId));
    }

    void (async () => {
      if (project.dataPlane) {
        await dispatch(probeDataPlaneThunk(projectId));
      }
      if (project.supabaseSupported) {
        await dispatch(probeSupabaseConfigThunk(projectId));
      }
      const expressRepo = getState().projectRepos.find(
        (r) => r.projectId === projectId && r.role === 'express',
      );
      if (expressRepo) {
        await dispatch(probeExpressRepoEnvForProjectThunk(projectId, expressRepo.repoName));
      }
    })();

    return 200;
  };
