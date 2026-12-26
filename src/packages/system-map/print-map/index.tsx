import { useMemo } from 'react';
import type { SystemMapLayout } from '@/model';
import { ArrowMarker } from '../arrow-marker';
import type { MapGraph } from '../build-map-graph';
import { getLineGeometry } from '../get-line-geometry';
import { lineDashes, lineStyles } from '../line-styles';
import { PartCard } from '../part-card';

const PADDING = 12;
const LABEL_HEIGHT = 26;

/** Close enough to the drawn width to keep a label on the page. */
const estimateLabelWidth = (text: string): number => text.length * 7 + 20;

type PrintMapProps = {
  graph: MapGraph;
  layout: SystemMapLayout;
};

/**
 * The whole map as one SVG for the PDF, whatever the canvas is zoomed to. Same boxes and line routes
 * as the canvas. Hidden on screen.
 */
export const PrintMap = ({ graph, layout }: PrintMapProps) => {
  const lines = useMemo(() => {
    const byId = new Map(graph.parts.map((part) => [part.id, part]));
    return graph.lines.flatMap((line) => {
      const source = byId.get(line.source);
      const target = byId.get(line.target);
      return source && target ? [{ line, ...getLineGeometry(source, target, line.kind) }] : [];
    });
  }, [graph]);

  const rects = [
    ...graph.parts,
    ...layout.groups,
    ...layout.labels.map((label) => ({ ...label, width: estimateLabelWidth(label.text), height: LABEL_HEIGHT })),
    ...lines.filter(({ line }) => line.label).map(({ line, labelX, labelY }) => ({
      x: labelX - estimateLabelWidth(line.label) / 2,
      y: labelY - LABEL_HEIGHT / 2,
      width: estimateLabelWidth(line.label),
      height: LABEL_HEIGHT,
    })),
  ];
  const left = Math.min(...rects.map((rect) => rect.x), ...lines.map((row) => row.left)) - PADDING;
  const top = Math.min(...rects.map((rect) => rect.y)) - PADDING;
  const right = Math.max(...rects.map((rect) => rect.x + rect.width), ...lines.map((row) => row.right)) + PADDING;
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.height)) + PADDING;

  return (
    <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} className={styles.svg} aria-hidden>
      <ArrowMarker id="map-arrow-print" />
      {layout.groups.map((group) => (
        <g key={group.id}>
          <rect x={group.x} y={group.y} width={group.width} height={group.height} rx={8} strokeWidth={2} className={styles.group} />
          <text x={group.x + 12} y={group.y + 19} className={styles.groupTitle}>
            {group.title}
          </text>
        </g>
      ))}
      {lines.map(({ line, path }) => (
        <path
          key={line.id}
          d={path}
          className={lineStyles[line.kind]}
          strokeWidth={1.5}
          strokeDasharray={lineDashes[line.kind]}
          markerEnd={line.kind === 'own' ? undefined : 'url(#map-arrow-print)'}
        />
      ))}
      {graph.parts.map((part) => (
        <foreignObject key={part.id} x={part.x} y={part.y} width={part.width} height={part.height}>
          <PartCard part={part} isSelected={false} />
        </foreignObject>
      ))}
      {lines.filter(({ line }) => line.label).map(({ line, labelX, labelY }) => (
        <text key={line.id} x={labelX} y={labelY + 4} textAnchor="middle" strokeWidth={4} className={styles.lineLabel}>
          {line.label}
        </text>
      ))}
      {layout.labels.map((label) => (
        <foreignObject key={label.id} x={label.x} y={label.y} width={1} height={1} className={styles.labelBox}>
          <span className={styles.label}>{label.text}</span>
        </foreignObject>
      ))}
    </svg>
  );
};

const styles = {
  svg: `
    hidden h-auto max-h-[6.3in] w-full print:block
  `,
  group: `
    fill-indigo-50 stroke-indigo-300
  `,
  groupTitle: `
    fill-indigo-900 text-xs font-semibold
  `,
  lineLabel: `
    fill-gray-900 stroke-white text-[11px] [paint-order:stroke]
  `,
  labelBox: `
    overflow-visible
  `,
  label: `
    inline-block whitespace-nowrap rounded bg-yellow-100 px-2 py-1 text-xs font-medium text-gray-900
  `,
};
