import type { SystemMapData, SystemMapProject } from '@/model';
import { describeEndpointSource } from '../describe-endpoint-source';
import { EndpointList } from '../endpoint-list';
import { getNodeName } from '../get-node-name';
import { LANE_ONLY_IDS, NODE_IDS } from '../map-nodes';

const THROUGH = {
  express: 'App-to-app gateway',
  main: 'Main gateway (should be app-to-app)',
  direct: 'No gateway (should be app-to-app)',
} as const;

type PrintEndpointsProps = {
  data: SystemMapData;
  projects: SystemMapProject[];
};

/** PDF pages after the map: connections, then endpoints by project. Hidden on screen. */
export const PrintEndpoints = ({ data, projects }: PrintEndpointsProps) => {
  const shownIds = new Set(projects.map((project) => project.id));
  /** Hub and the scheduler are always on the map, whatever the filter. */
  const boxIds: string[] = [NODE_IDS.hub, NODE_IDS.scheduler];
  const appLinks = data.links.filter(
    (link) => shownIds.has(link.to) && (shownIds.has(link.from) || boxIds.includes(link.from)),
  );
  const withDispatcher = projects.filter((project) => project.endpoints.source !== 'none' && !LANE_ONLY_IDS.includes(project.id));

  return (
    <div className={styles.root}>
      <section className={styles.page}>
        <h2 className={styles.title}>Which app calls which</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.head}>From</th>
              <th className={styles.head}>To</th>
              <th className={styles.head}>Through</th>
              <th className={styles.head}>Endpoints used</th>
            </tr>
          </thead>
          <tbody>
            {appLinks.map((link) => (
              <tr key={link.id} className={styles.row}>
                <td className={styles.cell}>{getNodeName(link.from, data.projects)}</td>
                <td className={styles.cell}>{getNodeName(link.to, data.projects)}</td>
                <td className={styles.cell}>{THROUGH[link.via]}</td>
                <td className={styles.endpoints}>{link.endpoints.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className={styles.page}>
        <h2 className={styles.title}>Endpoints by project</h2>
        <div className={styles.columns}>
          {withDispatcher.map((project) => (
            <div key={project.id} className={styles.project}>
              <h3 className={styles.name}>
                {project.name}
                {project.endpoints.items.length > 0 ? ` (${project.endpoints.items.length})` : ''}
              </h3>
              <p className={styles.source}>{describeEndpointSource(project.endpoints)}</p>
              <EndpointList endpoints={project.endpoints.items} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const styles = {
  root: `
    hidden print:block
  `,
  page: `
    break-before-page
  `,
  title: `
    mb-2 text-sm font-semibold text-gray-900
  `,
  table: `
    w-full border-collapse text-left text-[9px]
  `,
  head: `
    border-b border-gray-400 py-1 pr-3 font-semibold text-gray-700
  `,
  row: `
    break-inside-avoid
  `,
  cell: `
    whitespace-nowrap border-b border-gray-200 py-1 pr-3 align-top text-gray-900
  `,
  endpoints: `
    border-b border-gray-200 py-1 align-top font-mono text-[8px] text-gray-800
  `,
  columns: `
    columns-3 gap-5
  `,
  project: `
    mb-3
  `,
  name: `
    break-after-avoid text-[10px] font-semibold text-gray-900
  `,
  source: `
    mb-1 break-after-avoid text-[8px] text-gray-500
  `,
};
