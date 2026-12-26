import { Database, Server, Split } from 'lucide-react';
import type { SystemMapProject } from '@/model';
import { getDispatcherState } from '../get-dispatcher-state';
import type { ProjectTier } from '../parse-part-id';

type ProjectCardProps = {
  project: SystemMapProject;
  tier: ProjectTier;
  isSelected: boolean;
};

/** One part of a project: its API, its dispatcher or its storage. */
export const ProjectCard = ({ project, tier, isSelected }: ProjectCardProps) => {
  const studioStorage = project.studioServices.find((row) => row.tier === 'storage');
  const isRunning = {
    api: project.thisMac.api,
    called: project.studioServices.some((row) => row.tier === 'api' && row.status === 'healthy'),
    dispatcher: false,
    storage: studioStorage?.status === 'healthy' || project.thisMac.storage,
  }[tier];
  const dispatcherTone = getDispatcherState(project).tone;
  const tone = tier !== 'dispatcher' ? (isRunning ? 'running' : 'stopped') : dispatcherTone === 'none' ? 'stopped' : dispatcherTone;
  const label = {
    api: project.origin === 'outside' ? 'App outside Hub' : 'API',
    called: 'API',
    dispatcher: 'Dispatcher',
    storage: 'Storage',
  }[tier];
  const Icon = { api: Server, called: Server, dispatcher: Split, storage: Database }[tier];

  return (
    <div className={`${styles.card} ${isSelected ? styles.selected : styles.idle}`}>
      <span className={`${styles.icon} ${styles[tier]}`}>
        <Icon size={15} aria-hidden />
      </span>
      <div className={styles.body}>
        <span className={styles.name}>{project.name}</span>
        <span className={styles.state}>
          <span className={`${styles.dot} ${dotStyles[tone]}`} />
          {label}
        </span>
      </div>
    </div>
  );
};

const dotStyles = {
  running: `bg-emerald-500`,
  stopped: `bg-gray-300`,
  problem: `bg-amber-500`,
};

const styles = {
  card: `
    flex h-full w-full items-stretch overflow-hidden rounded-md border bg-white
  `,
  idle: `
    border-gray-300
  `,
  selected: `
    border-blue-600 ring-2 ring-blue-600
  `,
  icon: `
    flex w-8 shrink-0 items-center justify-center
  `,
  api: `
    bg-violet-100 text-violet-800
  `,
  called: `
    bg-violet-100 text-violet-800
  `,
  dispatcher: `
    bg-slate-200 text-slate-800
  `,
  storage: `
    bg-teal-100 text-teal-800
  `,
  body: `
    flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-2
  `,
  name: `
    truncate text-[13px] font-medium leading-tight text-gray-900
  `,
  state: `
    flex items-center gap-1 text-[10px] leading-tight text-gray-600
  `,
  dot: `
    size-1.5 shrink-0 rounded-full
  `,
};
