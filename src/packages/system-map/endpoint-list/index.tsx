import type { SystemMapEndpoint } from '@/model';

type EndpointListProps = {
  endpoints: SystemMapEndpoint[];
};

/** Method and path per line; routes open to other apps are marked. */
export const EndpointList = ({ endpoints }: EndpointListProps) => (
  <ul className={styles.list}>
    {endpoints.map((endpoint) => (
      <li key={`${endpoint.method} ${endpoint.path}`} className={styles.item} title={endpoint.summary}>
        <span className={styles.method}>{endpoint.method}</span>
        <span className={styles.path}>{endpoint.path}</span>
        {endpoint.appToApp ? <span className={styles.open}>open to apps</span> : null}
      </li>
    ))}
  </ul>
);

const styles = {
  list: `
    flex flex-col gap-0.5
  `,
  item: `
    flex items-baseline gap-1.5 text-[11px] leading-snug break-inside-avoid
    print:text-[8px]
  `,
  method: `
    w-11 shrink-0 font-mono text-[10px] text-gray-500 print:w-8 print:text-[7px]
  `,
  path: `
    min-w-0 break-all font-mono text-gray-800
  `,
  open: `
    shrink-0 rounded bg-violet-100 px-1 text-[10px] text-violet-800 print:text-[7px]
  `,
};
