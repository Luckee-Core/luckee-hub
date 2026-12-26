import type { SystemMapData, SystemMapLink } from '@/model';
import { getAnsweringTiers } from './get-answering-tiers';
import { getNodeName } from './get-node-name';
import { LANE_ONLY_IDS } from './map-nodes';

const VIA_LABELS: Record<SystemMapLink['via'], string> = {
  main: 'main gateway',
  express: 'app-to-app gateway',
  direct: 'direct, no gateway',
};

type LinkListProps = {
  title: string;
  /** Which end of each link to name. */
  side: 'from' | 'to';
  links: SystemMapLink[];
  data: SystemMapData;
  onSelect: (id: string) => void;
};

/** Callers or callees of one part, with the endpoints used and the file each link was read from. */
export const LinkList = ({ title, side, links, data, onSelect }: LinkListProps) => {
  if (links.length === 0) return null;
  return (
    <section>
      <h3 className={styles.title}>{title}</h3>
      <ul className={styles.list}>
        {links.map((link) => {
          const target = data.projects.find((project) => project.id === link.to);
          const cannotRoute = link.kind === 'app' && link.via === 'main' && target?.isRegistered === false;
          const isToGateway = LANE_ONLY_IDS.includes(link.to);
          const answers = getAnsweringTiers(link.endpoints);
          return (
            <li key={link.id} className={styles.item}>
              <button type="button" className={styles.name} onClick={() => onSelect(link[side])}>
                {getNodeName(link[side], data.projects)}
              </button>
              <span className={styles.via}>
                {' '}
                · {VIA_LABELS[link.via]}
                {link.via !== 'express' && !isToGateway ? ' (should use the app-to-app gateway)' : ''}
              </span>
              {isToGateway ? null : (
                <p className={styles.note}>
                  Answered by its {[answers.api ? 'API' : null, answers.storage ? 'storage' : null].filter(Boolean).join(' and ')}
                </p>
              )}
              {link.note ? <p className={styles.note}>{link.note}</p> : null}
              {cannotRoute ? (
                <p className={styles.problem}>
                  The target is not registered on the main gateway, so this only works with a direct URL.
                </p>
              ) : null}
              {link.endpoints.map((endpoint) => (
                <p key={endpoint} className={styles.endpoint}>
                  {endpoint}
                </p>
              ))}
              {link.sources.map((source) => (
                <p key={source} className={styles.source}>
                  {source}
                </p>
              ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const styles = {
  title: `
    mb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500
  `,
  list: `
    flex flex-col gap-2
  `,
  item: `
    text-xs
  `,
  name: `
    cursor-pointer font-medium text-blue-700 hover:underline
  `,
  via: `
    text-gray-600
  `,
  note: `
    text-[11px] text-gray-600
  `,
  problem: `
    text-[11px] text-red-700
  `,
  endpoint: `
    break-all font-mono text-[11px] text-gray-800
  `,
  source: `
    break-all text-[10px] text-gray-400
  `,
};
