'use client';

import {
  Background,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  type FinalConnectionState,
  type OnEdgesChange,
  type OnNodeDrag,
  type OnNodesChange,
  type XYPosition,
} from '@xyflow/react';
import { useMemo, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { changeSystemMapViewThunk } from '@/store/thunks/system-map';
import { createOpId } from '@/utils/activity';
import { ArrowMarker } from '../arrow-marker';
import type { MapGraph } from '../build-map-graph';
import { CanvasTools } from '../canvas-tools';
import { GroupNode } from '../group-node';
import { LabelNode } from '../label-node';
import { MapLine } from '../map-line';
import { parsePartId } from '../parse-part-id';
import { PartNode } from '../part-node';
import { useViewLayout } from '../use-view-layout';
import { applyNodeChanges } from './apply-node-changes';
import { findGroupMembers } from './find-group-members';
import type { MapFlowEdge, MapFlowNode, NodeOverlay } from './flow-types';
import { FIT_VIEW } from '../fit-view';
import { moveNodes } from './move-nodes';
import { releasePositions } from './release-positions';

/** Not named `group`: React Flow styles that type itself. */
const NODE_TYPES = { part: PartNode, label: LabelNode, area: GroupNode };
const EDGE_TYPES = { line: MapLine };

type GroupDrag = { groupId: string; start: XYPosition; members: Record<string, XYPosition> };

type FlowCanvasProps = {
  graph: MapGraph;
};

/** The interactive map: pan, zoom, drag, select, label, group and draw planned lines. */
export const FlowCanvas = ({ graph }: FlowCanvasProps) => {
  const dispatch = useAppDispatch();
  const { selectedNodeId } = useAppSelector((state) => state.systemMapBuilder);
  const { status } = useAppSelector((state) => state.systemMapLayout);
  const layout = useViewLayout();
  const [overlays, setOverlays] = useState<Record<string, NodeOverlay>>({});
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const groupDrags = useRef<GroupDrag[]>([]);
  const canEdit = status === 'ready';

  const nodes = useMemo((): MapFlowNode[] => {
    const base: MapFlowNode[] = [
      ...layout.groups.map((group) => ({
        id: group.id,
        type: 'area' as const,
        position: { x: group.x, y: group.y },
        width: group.width,
        height: group.height,
        // Behind the lines; while selected, above them so they do not cover its resize handles.
        zIndex: overlays[group.id]?.selected ? 1 : -1,
        ariaLabel: `Group ${group.title}`,
        data: { group },
      })),
      ...graph.parts.map((part) => ({
        id: part.id,
        type: 'part' as const,
        position: { x: part.x, y: part.y },
        width: part.width,
        height: part.height,
        deletable: false,
        zIndex: 2,
        ariaLabel: part.kind === 'project' ? `${part.project.name} ${part.tier}` : part.id,
        data: { part, isHighlighted: selectedNodeId === part.id || selectedNodeId === parsePartId(part.id).ownerId },
      })),
      ...layout.labels.map((label) => ({
        id: label.id,
        type: 'label' as const,
        position: { x: label.x, y: label.y },
        initialWidth: 120,
        initialHeight: 26,
        zIndex: 3,
        ariaLabel: `Label ${label.text}`,
        data: { label },
      })),
    ];
    return base.map((node) => ({ ...node, ...overlays[node.id] }));
  }, [graph.parts, layout.groups, layout.labels, overlays, selectedNodeId]);

  const edges = useMemo(
    (): MapFlowEdge[] =>
      graph.lines.map((line) => ({
        id: line.id,
        type: 'line',
        source: line.source,
        target: line.target,
        selected: line.id === selectedLineId,
        deletable: line.kind === 'planned',
        data: { line, isFaded: selectedNodeId !== null && !line.touches.includes(selectedNodeId) },
      })),
    [graph.lines, selectedLineId, selectedNodeId],
  );

  const handleNodeDragStart: OnNodeDrag<MapFlowNode> = (_event, _node, dragged) => {
    const draggedIds = new Set(dragged.map((node) => node.id));
    groupDrags.current = dragged
      .filter((node) => node.type === 'area')
      .map((node) => {
        const current = nodes.find((row) => row.id === node.id) ?? node;
        const rect = { ...current.position, width: current.width ?? 0, height: current.height ?? 0 };
        return { groupId: node.id, start: current.position, members: findGroupMembers(rect, nodes, draggedIds) };
      });
  };

  const handleNodesChange: OnNodesChange<MapFlowNode> = (changeset) => {
    const changes = changeset.toArray();
    const moves = changeset.getByType('position');
    const carried: Record<string, XYPosition> = {};
    for (const { groupId, start, members } of groupDrags.current) {
      const position = moves.find((move) => move.id === groupId)?.position;
      if (!position) continue;
      for (const [id, from] of Object.entries(members)) {
        carried[id] = { x: from.x + position.x - start.x, y: from.y + position.y - start.y };
      }
    }
    setOverlays((previous) => applyNodeChanges(previous, changes, carried));

    const selected = changeset.getByType('select').filter((change) => change.selected);
    if (selected.length === 1 && graph.parts.some((part) => part.id === selected[0].id)) {
      dispatch(SystemMapBuilderActions.selectNode(selected[0].id));
    }

    // Dropped, or nudged with the arrow keys: save, then let the saved place take over.
    const dropped = moves.filter((move) => move.dragging === false && move.position);
    if (dropped.length === 0) return;
    const moved = { ...carried, ...Object.fromEntries(dropped.map((move) => [move.id, move.position as XYPosition])) };
    groupDrags.current = [];
    void dispatch(changeSystemMapViewThunk((current) => moveNodes(current, graph.positions, moved)));
    setOverlays((previous) => releasePositions(previous, Object.keys(moved)));
  };

  const handleEdgesChange: OnEdgesChange<MapFlowEdge> = (changeset) => {
    for (const change of changeset.getByType('select')) {
      setSelectedLineId((previous) => (change.selected ? change.id : previous === change.id ? null : previous));
    }
  };

  const addPlannedLine = (from: string, to: string): void => {
    const isPart = (id: string): boolean => graph.parts.some((part) => part.id === id);
    if (from === to || !isPart(from) || !isPart(to)) return;
    if (layout.plannedLinks.some((link) => link.from === from && link.to === to)) return;
    const id = `planned-${createOpId()}`;
    void dispatch(
      changeSystemMapViewThunk((current) => ({ plannedLinks: [...current.plannedLinks, { id, from, to }] })),
    );
    setSelectedLineId(id);
    dispatch(SystemMapBuilderActions.setEditing(id));
  };

  /** Dropping anywhere on a box counts, not only on its dots. */
  const handleConnectEnd = (_event: MouseEvent | TouchEvent, connection: FinalConnectionState): void => {
    if (connection.isValid || !connection.fromNode || !connection.to) return;
    const { x, y } = connection.to;
    const target = graph.parts.find(
      (part) => x >= part.x && x <= part.x + part.width && y >= part.y && y <= part.y + part.height,
    );
    if (target) addPlannedLine(connection.fromNode.id, target.id);
  };

  const handleDelete = (removed: { nodes: MapFlowNode[]; edges: MapFlowEdge[] }): void => {
    const nodeIds = new Set(removed.nodes.filter((node) => node.type !== 'part').map((node) => node.id));
    const lineIds = new Set(removed.edges.filter((edge) => edge.data?.line.kind === 'planned').map((edge) => edge.id));
    if (nodeIds.size + lineIds.size === 0) return;
    void dispatch(
      changeSystemMapViewThunk((current) => ({
        labels: current.labels.filter((label) => !nodeIds.has(label.id)),
        groups: current.groups.filter((group) => !nodeIds.has(group.id)),
        plannedLinks: current.plannedLinks.filter((link) => !lineIds.has(link.id)),
        lineLabels: Object.fromEntries(Object.entries(current.lineLabels).filter(([id]) => !lineIds.has(id))),
      })),
    );
  };

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
      onNodesChange={handleNodesChange}
      onEdgesChange={handleEdgesChange}
      onNodeDragStart={handleNodeDragStart}
      onNodeClick={(_event, node) => {
        if (node.type === 'part') dispatch(SystemMapBuilderActions.selectNode(node.id));
      }}
      onPaneClick={() => dispatch(SystemMapBuilderActions.selectNode(null))}
      onConnect={({ source, target }) => addPlannedLine(source, target)}
      onConnectEnd={handleConnectEnd}
      onDelete={handleDelete}
      connectionMode={ConnectionMode.Loose}
      connectOnClick={false}
      nodesDraggable={canEdit}
      nodesConnectable={canEdit}
      selectNodesOnDrag={false}
      elevateNodesOnSelect={false}
      zoomOnDoubleClick={false}
      deleteKeyCode={canEdit ? ['Backspace', 'Delete'] : null}
      minZoom={0.2}
      maxZoom={2.5}
      fitView
      fitViewOptions={FIT_VIEW}
      forceColorMode="light"
      className={styles.flow}
    >
      <Background gap={20} />
      <Controls showInteractive={false} fitViewOptions={FIT_VIEW} />
      <MiniMap position="bottom-right" width={140} height={100} className={styles.miniMap} pannable zoomable nodeColor={(node) => (node.type === 'area' ? '#e0e7ff' : '#9ca3af')} />
      <CanvasTools canEdit={canEdit} />
      <svg className={styles.defs} aria-hidden>
        <ArrowMarker id="map-arrow" />
      </svg>
    </ReactFlow>
  );
};

const styles = {
  flow: `
    rounded bg-white
  `,
  miniMap: `
    border border-gray-200
  `,
  defs: `
    absolute size-0
  `,
};
