import type { AppThunk } from "@/store/store";
import { CurrentProjectActions } from "@/store/current/currentProject";

/**
 * Copy runtime fields from the catalog entry onto the open project (detail page) when they changed.
 */
export const syncCurrentProjectFromCatalogThunk =
  (): AppThunk<void> => (dispatch, getState) => {
    const currentProject = getState().currentProject;
    const refreshedCurrent = getState().projects[currentProject.id];
    if (
      refreshedCurrent &&
      (refreshedCurrent.apiPort !== currentProject.apiPort ||
        refreshedCurrent.hookStatus !== currentProject.hookStatus ||
        refreshedCurrent.webUrl !== currentProject.webUrl ||
        refreshedCurrent.enabled !== currentProject.enabled ||
        refreshedCurrent.postgresActiveConsumer !==
          currentProject.postgresActiveConsumer ||
        refreshedCurrent.storageExpressSupported !==
          currentProject.storageExpressSupported ||
        refreshedCurrent.storageRunning !== currentProject.storageRunning ||
        refreshedCurrent.storagePort !== currentProject.storagePort)
    ) {
      dispatch(
        CurrentProjectActions.setCurrentProject({
          ...currentProject,
          apiPort: refreshedCurrent.apiPort,
          hookStatus: refreshedCurrent.hookStatus,
          webUrl: refreshedCurrent.webUrl,
          enabled: refreshedCurrent.enabled,
          postgresActiveConsumer: refreshedCurrent.postgresActiveConsumer,
          storageExpressSupported: refreshedCurrent.storageExpressSupported,
          storageRunning: refreshedCurrent.storageRunning,
          storagePort: refreshedCurrent.storagePort,
        }),
      );
    }
  };
