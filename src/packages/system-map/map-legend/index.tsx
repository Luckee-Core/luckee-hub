import type { MapLineKind } from '../build-map-graph';
import { lineDashes, lineStyles } from '../line-styles';

const LINES: { kind: MapLineKind; label: string }[] = [
  { kind: 'main', label: 'Main gateway' },
  { kind: 'app', label: 'App-to-app gateway' },
  { kind: 'pass', label: 'Storage' },
  { kind: 'manages', label: 'Scheduled jobs' },
  { kind: 'wrong', label: 'Skips the gateway (needs fixing)' },
  { kind: 'own', label: 'Not on a gateway' },
  { kind: 'planned', label: 'Planned' },
];

/** Line styles and status dots, above the map on screen and in the PDF. */
export const MapLegend = () => (
  <ul className={styles.list} aria-label="Legend">
    {LINES.map(({ kind, label }) => (
      <li key={kind} className={styles.item}>
        <svg width={30} height={8} aria-hidden>
          <line x1={0} x2={30} y1={4} y2={4} className={lineStyles[kind]} strokeWidth={2} strokeDasharray={lineDashes[kind]} />
        </svg>
        {label}
      </li>
    ))}
    <li className={styles.item}>
      <span className={`${styles.dot} ${styles.running}`} /> Running
    </li>
    <li className={styles.item}>
      <span className={`${styles.dot} ${styles.stopped}`} /> Not running
    </li>
    <li className={styles.item}>
      <span className={`${styles.dot} ${styles.problem}`} /> Not registered or unknown
    </li>
  </ul>
);

const styles = {
  list: `
    flex flex-wrap gap-x-5 gap-y-1 px-1 text-[11px] text-gray-600 print:text-[9px]
  `,
  item: `
    flex items-center gap-1.5
  `,
  dot: `
    size-2 rounded-full
  `,
  running: `
    bg-emerald-500
  `,
  stopped: `
    bg-gray-300
  `,
  problem: `
    bg-amber-500
  `,
};
