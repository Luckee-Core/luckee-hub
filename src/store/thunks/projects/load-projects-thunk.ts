import { trackUserAction } from '@/utils/activity';
import { listProjectsApi } from '@/api/projects';
import type { ActivityTrigger } from '@/model';
import type { AppThunk } from '@/store/store';
import { ProjectsBuilderActions } from '@/store/builders/projectsBuilder';
import { ProjectsActions } from '@/store/dumps/projects';
import { ProjectReposActions } from '@/store/dumps/projectRepos';
import { wait } from '@/utils/async';
import { TerminalSidebarBuilderActions } from '@/store/builders/terminalSidebarBuilder';
import { syncTerminalSessionsThunk } from '@/store/thunks/terminal-sidebar/sync-terminal-sessions-thunk';
import { syncCurrentProjectFromCatalogThunk } from './sync-current-project-from-catalog-thunk';

/** First load keeps the loading state up at least this long so it doesn't flash. */
const MIN_INITIAL_LOAD_MS = 300;

type LoadProjectsOptions = {
  /** Curl/lsof ports for Ready / API running / Web running badges. */
  live?: boolean;
  /** After a live list, reopen WebSockets for existing session ids. */
  reconnectTerminals?: boolean;
  /** With `live`, also run a full terminal sync (restore PTYs). Default true; the 30s poll passes false. */
  syncTerminals?: boolean;
  /** Activity page label for the request (default `user`). */
  trigger?: ActivityTrigger;
};

/**
 * Load the project catalog and hub.local.json setup status from hub Express.
 */
export const loadProjectsThunk =
  (options: LoadProjectsOptions = {}): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    const live = options.live ?? false;
    const reconnectTerminals = options.reconnectTerminals ?? false;
    const syncTerminals = options.syncTerminals ?? true;
    const hasProjects = Object.keys(getState().projects).length > 0;

    if (!hasProjects) {
      dispatch(ProjectsBuilderActions.setListLoadStatus('loading'));
      dispatch(ProjectsBuilderActions.setListError(null));
      dispatch(ProjectsBuilderActions.setCatalogWarning(null));
    }

    const [result] = await Promise.all([
      listProjectsApi({ live, trigger: options.trigger }),
      hasProjects ? Promise.resolve() : wait(MIN_INITIAL_LOAD_MS),
    ]);
    if (!result.success || !result.data) {
      if (!hasProjects) {
        dispatch(ProjectsBuilderActions.setListLoadStatus('error'));
        dispatch(ProjectsBuilderActions.setListError(result.error ?? 'Failed to load projects'));
      } else {
        dispatch(ProjectsBuilderActions.setListLoadStatus('loaded'));
        dispatch(ProjectsBuilderActions.setListError(result.error ?? 'Failed to load projects'));
      }
      return result.httpStatus === 400 ? 400 : 500;
    }

    dispatch(ProjectsActions.setProjects(result.data.projects));
    dispatch(ProjectReposActions.setProjectRepos(result.data.repos));
    dispatch(ProjectsBuilderActions.setListLoadStatus('loaded'));
    dispatch(ProjectsBuilderActions.setListError(null));
    dispatch(
      ProjectsBuilderActions.setCatalogWarning(result.data.catalogWarning ?? null),
    );

    dispatch(syncCurrentProjectFromCatalogThunk());

    if (live && syncTerminals) {
      await dispatch(syncTerminalSessionsThunk({ mode: 'sync', trigger: options.trigger }));
      if (reconnectTerminals) {
        dispatch(TerminalSidebarBuilderActions.bumpConnectionEpoch());
      }
    }

    return 200;
  };

type RefreshProjectsOptions = {
  reconnectTerminals?: boolean;
};

/**
 * Full refresh with live port probes (Refresh button).
 */
export const refreshProjectsThunk =
  (options: RefreshProjectsOptions = {}): AppThunk<Promise<200 | 400 | 500>> =>
  (dispatch) =>
    trackUserAction('load-servers', 'Refresh servers', null, async () => {
      dispatch(ProjectsBuilderActions.setListLoadStatus('loading'));
      dispatch(ProjectsBuilderActions.setListError(null));
      return dispatch(
        loadProjectsThunk({
          live: true,
          reconnectTerminals: options.reconnectTerminals ?? false,
        }),
      );
    });
