import type { SystemMapGateway } from '@/model';
import { NODE_IDS, NODE_NAMES } from '../map-nodes';

type GatewayCardProps = {
  id: string;
  gateway: SystemMapGateway | undefined;
  isSelected: boolean;
};

/** One studio gateway with its port, whether it answered, and how many routes it has loaded. */
export const GatewayCard = ({ id, gateway, isSelected }: GatewayCardProps) => {
  const isUp = gateway?.status === 'up';
  const port = id === NODE_IDS.mainGateway ? ':3010' : ':3115';
  const count = gateway?.endpointCount ?? null;
  return (
    <div className={`${styles.card} ${isSelected ? styles.selected : id === NODE_IDS.mainGateway ? styles.main : styles.app}`}>
      <p className={styles.name}>{NODE_NAMES[id]}</p>
      <p className={isUp ? styles.line : styles.problem}>
        <span className={`${styles.dot} ${isUp ? styles.up : styles.down}`} />
        {port} · {isUp ? 'running' : 'not answering'}
      </p>
      <p className={styles.line}>{count === null ? 'Routes unknown' : `${count} routes loaded now`}</p>
    </div>
  );
};

const styles = {
  card: `
    flex h-full w-full flex-col justify-center gap-0.5 rounded-md border-2 px-3
  `,
  main: `
    border-orange-500 bg-orange-50
  `,
  app: `
    border-blue-600 bg-blue-50
  `,
  selected: `
    border-blue-600 bg-white ring-2 ring-blue-600
  `,
  name: `
    text-sm font-semibold text-gray-900
  `,
  line: `
    flex items-center gap-1.5 text-[11px] text-gray-600
  `,
  problem: `
    flex items-center gap-1.5 text-[11px] text-red-700
  `,
  dot: `
    size-2 rounded-full
  `,
  up: `
    bg-emerald-500
  `,
  down: `
    bg-red-500
  `,
};
