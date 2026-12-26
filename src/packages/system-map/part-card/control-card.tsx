import { NODE_IDS, NODE_NAMES } from '../map-nodes';

const LINES: Record<string, string> = {
  [NODE_IDS.coordinator]: 'Planned, not built yet',
  [NODE_IDS.hub]: 'Sets up and starts projects on this Mac',
  [NODE_IDS.scheduler]: 'Runs timed jobs, reports failures to Ops Tracker',
};

type ControlCardProps = {
  id: string;
  isSelected: boolean;
};

/** Hub, Local Scheduler or the Coordinator, which is dashed because it is only planned. */
export const ControlCard = ({ id, isSelected }: ControlCardProps) => {
  const isPlanned = id === NODE_IDS.coordinator;
  return (
    <div className={`${styles.card} ${isPlanned ? styles.planned : ''} ${isSelected ? styles.selected : styles.idle}`}>
      <p className={isPlanned ? styles.plannedName : styles.name}>{NODE_NAMES[id]}</p>
      <p className={styles.line}>{LINES[id]}</p>
    </div>
  );
};

const styles = {
  card: `
    flex h-full w-full flex-col justify-center gap-0.5 rounded-md border bg-white px-3
  `,
  planned: `
    border-dashed
  `,
  idle: `
    border-gray-400
  `,
  selected: `
    border-blue-600 ring-2 ring-blue-600
  `,
  name: `
    text-sm font-semibold text-gray-900
  `,
  plannedName: `
    text-sm font-semibold text-gray-500
  `,
  line: `
    text-[11px] leading-snug text-gray-600
  `,
};
