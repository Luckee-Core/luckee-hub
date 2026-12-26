'use client';

import { Handle, Position } from '@xyflow/react';
import type { MapPart } from '../build-map-graph';
import { PartCard } from '../part-card';

type PartNodeProps = {
  data: { part: MapPart; isHighlighted: boolean };
  selected: boolean;
};

/** A part on the canvas. The dots on its sides start a planned line. */
export const PartNode = ({ data, selected }: PartNodeProps) => (
  <div className={styles.node}>
    <PartCard part={data.part} isSelected={selected || data.isHighlighted} />
    <Handle id="left" type="source" position={Position.Left} className={styles.handle} />
    <Handle id="right" type="source" position={Position.Right} className={styles.handle} />
  </div>
);

const styles = {
  node: `
    group h-full w-full cursor-grab active:cursor-grabbing
  `,
  handle: `
    size-3! border-2! border-white! bg-pink-600! opacity-0 transition-opacity group-hover:opacity-100
  `,
};
