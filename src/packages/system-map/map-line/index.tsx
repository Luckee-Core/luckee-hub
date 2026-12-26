'use client';

import { BaseEdge, EdgeLabelRenderer, useInternalNode } from '@xyflow/react';
import type { MapLine as MapLineData } from '../build-map-graph';
import { getLineGeometry } from '../get-line-geometry';
import { FADED_LINE, lineDashes, lineStyles } from '../line-styles';
import { LineLabel } from './line-label';

type MapLineProps = {
  source: string;
  target: string;
  selected?: boolean;
  data?: { line: MapLineData; isFaded: boolean };
};

/** A line that re-routes as either end moves. Its label sits above the boxes. */
export const MapLine = ({ source, target, selected = false, data }: MapLineProps) => {
  const from = useInternalNode(source);
  const to = useInternalNode(target);
  if (!data || !from || !to) return null;

  const { line, isFaded } = data;
  const toRect = (node: typeof from) => ({
    ...node.internals.positionAbsolute,
    width: node.measured.width ?? 0,
    height: node.measured.height ?? 0,
  });
  const { path, labelX, labelY } = getLineGeometry(toRect(from), toRect(to), line.kind);

  return (
    <>
      <BaseEdge
        path={path}
        className={`${lineStyles[line.kind]} ${isFaded ? FADED_LINE : ''}`}
        strokeWidth={selected ? 3.5 : 1.5}
        strokeDasharray={lineDashes[line.kind]}
        markerEnd={line.kind === 'own' ? undefined : 'url(#map-arrow)'}
        interactionWidth={14}
      />
      <EdgeLabelRenderer>
        {/* React Flow places line labels with a transform, so this one inline style is needed (ADR 028). */}
        <div
          className={`${styles.label} ${isFaded ? FADED_LINE : ''}`}
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
        >
          <LineLabel line={line} isSelected={selected} />
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

/** Above 1000, where React Flow lifts a selected line; otherwise the line takes the label's clicks. */
const styles = {
  label: `
    nodrag nopan pointer-events-auto absolute z-[1001]
  `,
};
