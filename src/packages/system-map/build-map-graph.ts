import type { SystemMapData, SystemMapGateway, SystemMapLayout, SystemMapPosition, SystemMapProject } from '@/model';
import { buildDefaultPositions } from './build-default-positions';
import { getAnsweringTiers } from './get-answering-tiers';
import { getCalledApiIds } from './get-called-api-ids';
import { getProjectTiers } from './get-project-tiers';
import { insertCalledApis } from './insert-called-apis';
import { NODE_IDS } from './map-nodes';
import { parsePartId, type ProjectTier } from './parse-part-id';
import { PART_SIZES } from './part-sizes';

export type MapRect = { x: number; y: number; width: number; height: number };

export type MapPart = MapRect &
  (
    | { id: string; kind: 'control' }
    | { id: string; kind: 'gateway'; gateway: SystemMapGateway | undefined }
    | { id: string; kind: 'project'; tier: ProjectTier; project: SystemMapProject }
  );

/**
 * `main` and `app` are the two gateways' traffic. `pass` is a dispatcher reaching its own storage.
 * `own` ties together a project's parts that no gateway reaches; it is not a call. `wrong` is a call
 * that goes around the gateway it should use.
 */
export type MapLineKind = 'own' | 'main' | 'app' | 'pass' | 'manages' | 'wrong' | 'planned';

export type MapLine = {
  id: string;
  source: string;
  target: string;
  kind: MapLineKind;
  label: string;
  /** Selecting one of these parts, or their projects, keeps the line at full strength. */
  touches: string[];
};

export type MapGraph = {
  parts: MapPart[];
  lines: MapLine[];
  /** Every box's place, also of boxes this view does not show. */
  positions: Record<string, SystemMapPosition>;
};

const CONTROL_IDS: string[] = [NODE_IDS.coordinator, NODE_IDS.hub, NODE_IDS.scheduler];

/** Turns the map data and the user's arrangement into boxes and lines, for both the canvas and the PDF. */
export const buildMapGraph = (
  data: SystemMapData,
  projects: SystemMapProject[],
  layout: SystemMapLayout,
): MapGraph => {
  const calledApiIds = getCalledApiIds(data);
  const positions = insertCalledApis(buildDefaultPositions(projects, layout.positions), calledApiIds);
  const parts: MapPart[] = [
    ...CONTROL_IDS.map((id) => ({ id, kind: 'control' as const, ...positions[id], ...PART_SIZES.control })),
    ...[NODE_IDS.mainGateway, NODE_IDS.expressGateway].map((id) => ({
      id,
      kind: 'gateway' as const,
      gateway: data.gateways.find((row) => (row.id === 'main') === (id === NODE_IDS.mainGateway)),
      ...positions[id],
      ...PART_SIZES.gateway,
    })),
    ...projects.flatMap((project) =>
      [...getProjectTiers(project), ...(calledApiIds.includes(project.id) ? (['called'] as const) : [])].map((tier) => ({
        id: `${tier}:${project.id}`,
        kind: 'project' as const,
        tier,
        project,
        ...positions[`${tier}:${project.id}`],
        ...PART_SIZES.project,
      })),
    ),
  ];
  const shown = new Set(parts.map((part) => part.id));
  const lines = new Map<string, MapLine>();
  const add = (id: string, source: string, target: string, kind: MapLineKind, touches: string[] = []): void => {
    if (!shown.has(source) || !shown.has(target)) return;
    const existing = lines.get(id);
    if (existing) {
      existing.touches.push(...touches);
      return;
    }
    lines.set(id, {
      id,
      source,
      target,
      kind,
      label: layout.lineLabels[id] ?? '',
      touches: [source, target, parsePartId(source).ownerId, parsePartId(target).ownerId, ...touches],
    });
  };

  /**
   * A call goes caller → gateway → dispatcher → storage for `/api/storage` paths, or the project's API
   * for the rest. Lines are shared by every call that takes them, and know those
   * calls' ends, so selecting a box shows its calls the whole way through.
   */
  const addCall = (
    source: string,
    projectId: string,
    via: 'main' | 'express',
    kind: MapLineKind,
    answers: { api: boolean; storage: boolean },
  ): void => {
    const gatewayId = via === 'main' ? NODE_IDS.mainGateway : NODE_IDS.expressGateway;
    const dispatcherId = `dispatcher:${projectId}`;
    const storageId = `storage:${projectId}`;
    const calledId = `called:${projectId}`;
    const gatewayKind = via === 'main' ? 'main' : 'app';
    const callers = [source, parsePartId(source).ownerId];
    const ends = [
      ...callers,
      dispatcherId,
      projectId,
      ...(answers.api ? [calledId] : []),
      ...(answers.storage ? [storageId] : []),
    ];
    add(`${source}>${gatewayId}`, source, gatewayId, kind, ends);
    // The main gateway only reaches registered projects.
    const isReachable = via === 'express' || projects.some((project) => project.id === projectId && project.isRegistered);
    if (!isReachable) return;
    add(`${gatewayId}>${projectId}`, gatewayId, dispatcherId, gatewayKind, ends);
    if (answers.api) add(`${via}-api:${projectId}`, dispatcherId, calledId, gatewayKind, [...callers, gatewayId]);
    if (answers.storage) add(`pass:${projectId}`, dispatcherId, storageId, 'pass', [...callers, gatewayId]);
  };

  for (const project of projects) {
    const apiId = `api:${project.id}`;
    const dispatcherId = `dispatcher:${project.id}`;
    // A project's own data goes the same way as everyone else's calls.
    if (project.isRegistered) addCall(apiId, project.id, 'main', 'main', { api: false, storage: true });
    else add(`own:${project.id}`, apiId, project.hasDispatcher ? dispatcherId : `storage:${project.id}`, 'own');
    add(`pass:${project.id}`, dispatcherId, `storage:${project.id}`, 'pass');
    if (project.endpoints.items.some((endpoint) => endpoint.appToApp)) {
      add(`${NODE_IDS.expressGateway}>${project.id}`, NODE_IDS.expressGateway, dispatcherId, 'app');
      add(`express-api:${project.id}`, dispatcherId, `called:${project.id}`, 'app', [NODE_IDS.expressGateway]);
    }
  }
  for (const link of data.links) {
    const source = CONTROL_IDS.includes(link.from) ? link.from : `api:${link.from}`;
    if (link.via !== 'direct') {
      const kind = link.kind === 'manages' ? 'manages' : link.via === 'express' ? 'app' : 'main';
      addCall(source, link.to, link.via, kind, getAnsweringTiers(link.endpoints));
    } else if (shown.has(link.to)) {
      // A job on a gateway itself shares the line of jobs that go through it.
      add(`${source}>${link.to}`, source, link.to, 'manages');
    } else {
      add(link.id, source, `api:${link.to}`, 'wrong');
    }
  }
  for (const link of layout.plannedLinks) add(link.id, link.from, link.to, 'planned');

  return { parts, lines: [...lines.values()], positions };
};
