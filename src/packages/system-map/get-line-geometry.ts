import type { MapLineKind, MapRect } from './build-map-graph';

export type LineGeometry = {
  path: string;
  labelX: number;
  labelY: number;
  /** Furthest left and right the line reaches, so the PDF can make room for it. */
  left: number;
  right: number;
};

/** Lines of different kinds meet a box at different heights, so they do not cover each other. */
const OFFSETS: Record<MapLineKind, number> = {
  own: 0,
  main: -8,
  app: 8,
  pass: 0,
  wrong: 0,
  manages: 13,
  planned: 16,
};

/**
 * Route between two boxes wherever they are. Side by side: a curve between the facing sides. One above
 * the other: calls go straight up or down; jobs arc on the left and planned lines on the right.
 */
export const getLineGeometry = (source: MapRect, target: MapRect, kind: MapLineKind): LineGeometry => {
  const sourceRight = source.x + source.width;
  const targetRight = target.x + target.width;
  const isStacked = source.x < targetRight && target.x < sourceRight;
  const isJob = kind === 'manages' || kind === 'wrong';

  if (isStacked && !isJob && kind !== 'planned') {
    const x = (Math.max(source.x, target.x) + Math.min(sourceRight, targetRight)) / 2;
    const isDown = target.y > source.y;
    const from = isDown ? source.y + source.height : source.y;
    const to = isDown ? target.y - 2 : target.y + target.height + 2;
    return { path: `M ${x} ${from} L ${x} ${to}`, labelX: x, labelY: (from + to) / 2, left: x, right: x };
  }

  let x1: number;
  let x2: number;
  let y1 = source.y + source.height / 2 + OFFSETS[kind];
  let y2 = target.y + target.height / 2 + OFFSETS[kind];
  let c1: number;
  let c2: number;
  if (isStacked) {
    x1 = isJob ? source.x : sourceRight;
    x2 = isJob ? target.x - 3 : targetRight + 3;
    y1 = source.y + source.height * 0.3;
    y2 = target.y + target.height * 0.7;
    const bulge = 40 + Math.min(Math.abs(y2 - y1) / 5, 160);
    c1 = isJob ? Math.min(x1, x2) - bulge : Math.max(x1, x2) + bulge;
    c2 = c1;
  } else {
    const goesRight = target.x >= sourceRight;
    x1 = goesRight ? sourceRight : source.x;
    x2 = goesRight ? target.x - 2 : targetRight + 2;
    const pull = Math.max(Math.abs(x2 - x1) / 2, 24) * (goesRight ? 1 : -1);
    c1 = x1 + pull;
    c2 = x2 - pull;
  }
  const middleX = (x1 + 3 * c1 + 3 * c2 + x2) / 8;
  return {
    path: `M ${x1} ${y1} C ${c1} ${y1}, ${c2} ${y2}, ${x2} ${y2}`,
    labelX: middleX,
    labelY: (y1 + y2) / 2,
    left: Math.min(x1, x2, middleX),
    right: Math.max(x1, x2, middleX),
  };
};
