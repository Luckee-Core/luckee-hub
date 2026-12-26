import type { Edge, Node } from '@xyflow/react';
import type { SystemMapGroup, SystemMapLabel } from '@/model';
import type { MapLine, MapPart } from '../build-map-graph';

export type MapFlowNode =
  | Node<{ part: MapPart; isHighlighted: boolean }, 'part'>
  | Node<{ label: SystemMapLabel }, 'label'>
  | Node<{ group: SystemMapGroup }, 'area'>;

export type MapFlowEdge = Edge<{ line: MapLine; isFaded: boolean }, 'line'>;

/** What React Flow is doing to a node right now; saved places come from Redux. */
export type NodeOverlay = Partial<
  Pick<MapFlowNode, 'position' | 'width' | 'height' | 'measured' | 'selected' | 'dragging' | 'resizing'>
>;
