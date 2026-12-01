import { getProjectRuntimeApi } from '@/api/projects';
import type { ActivityTrigger, HookStatus } from '@/model';
import type { AppThunk } from '@/store/store';
import { ProjectsBuilderActions } from '@/store/builders/projectsBuilder';
import { ProjectsActions } from '@/store/dumps/projects';
import { syncCurrentProjectFromCatalogThunk } from './sync-current-project-from-catalog-thunk';

/** Only these statuses can change with a live probe; earlier ones stop at filesystem checks. */
const PROBEABLE_STATUSES: HookStatus[] = ['configured', 'api_running', 'web_running', 'ready'];

let inFlight: Promise<void> | null = null;

/**
 * Live-probe each set-up project in its own request and update its row as soon as that probe
 * returns, instead of waiting for one request that probes every project.
 */
export const probeProjectsRuntimeThunk =
  (trigger: ActivityTrigger = 'user'): AppThunk<Promise<void>> =>
  (dispatch, getState) => {
    if (inFlight) {
      console.log('⏭️ [projects.probeProjectsRuntimeThunk] Probe batch already running');
      return inFlight;
    }

    const projectIds = Object.values(getState().projects)
      .filter((project) => project.enabled && PROBEABLE_STATUSES.includes(project.hookStatus))
      .map((project) => project.id);

    if (projectIds.length === 0) {
      console.log('🔍 [projects.probeProjectsRuntimeThunk] No set-up projects to probe');
      return Promise.resolve();
    }

    const batchStartedAt = Date.now();
    console.log('🚀 [projects.probeProjectsRuntimeThunk] Probing projects', { projectIds });
    dispatch(ProjectsBuilderActions.startRuntimeProbe(projectIds));

    inFlight = Promise.all(
      projectIds.map(async (projectId) => {
        const startedAt = Date.now();
        const result = await getProjectRuntimeApi(projectId, { trigger });
        if (result.success && result.data?.project) {
          const { project } = result.data;
          console.log('✅ [projects.probeProjectsRuntimeThunk] Project probed', {
            projectId,
            hookStatus: project.hookStatus,
            webUrl: project.webUrl ?? null,
            durationMs: Date.now() - startedAt,
          });
          // Skip if the project was removed from the catalog while probing.
          if (getState().projects[projectId]) {
            dispatch(ProjectsActions.upsertProject(project));
            dispatch(syncCurrentProjectFromCatalogThunk());
          }
        } else {
          console.error('❌ [projects.probeProjectsRuntimeThunk] Probe failed', {
            projectId,
            httpStatus: result.httpStatus,
            error: result.error,
          });
        }
        dispatch(ProjectsBuilderActions.finishRuntimeProbe(projectId));
      }),
    )
      .then(() => {
        console.log('✅ [projects.probeProjectsRuntimeThunk] Probe batch finished', {
          count: projectIds.length,
          durationMs: Date.now() - batchStartedAt,
        });
      })
      .finally(() => {
        inFlight = null;
      });

    return inFlight;
  };
