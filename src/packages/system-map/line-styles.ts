import type { MapLineKind } from './build-map-graph';

/** One colour per kind of line, and one per gateway. Dashed lines are not calls through a gateway. */
export const lineStyles: Record<MapLineKind, string> = {
  own: `fill-none stroke-gray-400`,
  main: `fill-none stroke-orange-500`,
  app: `fill-none stroke-blue-600`,
  pass: `fill-none stroke-teal-600`,
  wrong: `fill-none stroke-red-600`,
  manages: `fill-none stroke-emerald-600`,
  planned: `fill-none stroke-pink-600`,
};

export const lineDashes: Record<MapLineKind, string | undefined> = {
  own: '1 4',
  main: undefined,
  app: undefined,
  pass: undefined,
  wrong: '7 3',
  manages: '2 3',
  planned: '10 5',
};

export const FADED_LINE = 'opacity-10';
