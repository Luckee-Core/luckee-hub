'use client';

import { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchSystemMapLayoutThunk, fetchSystemMapThunk } from '@/store/thunks/system-map';
import { buildMapGraph } from './build-map-graph';
import { DetailsPanel } from './details-panel';
import { FlowCanvas } from './flow-canvas';
import { MapLegend } from './map-legend';
import { LANE_ONLY_IDS } from './map-nodes';
import { PrintEndpoints } from './print-endpoints';
import { PrintMap } from './print-map';
import { StructureEditor } from './structure-editor';
import { SystemMapToolbar } from './toolbar';
import { useViewLayout } from './use-view-layout';

/**
 * System map (ADR 028): every Luckee moving part and how they connect, on a canvas the user can
 * rearrange and label. Prints as a one-page landscape map followed by endpoint lists.
 */
export const SystemMap = () => {
  const dispatch = useAppDispatch();
  const { data, error } = useAppSelector((state) => state.systemMap);
  const { viewId, selectedNodeId, structureDraft } = useAppSelector((state) => state.systemMapBuilder);
  const { layout: savedLayout, status: layoutStatus } = useAppSelector((state) => state.systemMapLayout);
  const layout = useViewLayout();
  const structure = savedLayout.structures.find((row) => row.id === viewId);

  useEffect(() => {
    void dispatch(fetchSystemMapThunk());
    void dispatch(fetchSystemMapLayoutThunk());
  }, [dispatch]);

  const allProjects = useMemo(
    () => (data?.projects ?? []).filter((project) => !LANE_ONLY_IDS.includes(project.id)),
    [data],
  );
  const visibleProjects = useMemo(() => {
    if (structure) return allProjects.filter((project) => structure.projectIds.includes(project.id));
    return viewId === 'all' ? allProjects : allProjects.filter((project) => project.isMain);
  }, [allProjects, structure, viewId]);
  const graph = useMemo(
    () => (data ? buildMapGraph(data, visibleProjects, layout) : null),
    [data, visibleProjects, layout],
  );

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <h1 className={styles.title}>Luckee System Map{structure ? `: ${structure.name}` : ''}</h1>
        <p className={styles.subtitle}>
          Click a box to see only its calls. Drag to move, double-click text to edit.
        </p>
      </div>
      <SystemMapToolbar shownCount={visibleProjects.length} />
      {structureDraft ? <StructureEditor draft={structureDraft} projects={allProjects} /> : null}
      {error ? <p className={styles.error}>Could not refresh the map: {error}</p> : null}
      {data && graph && layoutStatus !== 'loading' ? (
        <>
          <MapLegend />
          <div className={styles.canvas}>
            {/* Another view, or other projects in it, shows other boxes, so the canvas starts over and fits them. */}
            <FlowCanvas key={`${viewId}:${structure?.projectIds.join() ?? ''}`} graph={graph} />
            {selectedNodeId ? <DetailsPanel data={data} partId={selectedNodeId} /> : null}
          </div>
          <PrintMap graph={graph} layout={layout} />
          <PrintEndpoints data={data} projects={visibleProjects} />
        </>
      ) : error ? null : (
        <p className={styles.loading}>Loading the map…</p>
      )}
    </div>
  );
};

const styles = {
  page: `
    w-full flex flex-col gap-3 print-page-system-map print:block
  `,
  intro: `
    flex flex-col gap-0.5
  `,
  title: `
    text-lg font-semibold text-gray-900
  `,
  subtitle: `
    text-sm text-gray-600 print:hidden
  `,
  error: `
    rounded border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 print:hidden
  `,
  loading: `
    py-10 text-center text-sm text-gray-500
  `,
  canvas: `
    relative h-[calc(100vh-18.5rem)] min-h-[480px] rounded border border-gray-300 print:hidden
  `,
};
