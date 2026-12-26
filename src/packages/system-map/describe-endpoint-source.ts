import type { SystemMapEndpointList } from '@/model';

const formatDay = (value: string | null): string =>
  value
    ? new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'an unknown date';

/** Says how fresh an endpoint list is, and never presents an unknown list as empty. */
export const describeEndpointSource = (list: SystemMapEndpointList): string => {
  switch (list.source) {
    case 'live':
      return 'Live from the main gateway';
    case 'last-seen':
      return `Last seen running ${formatDay(list.seenAt)}`;
    case 'code':
      return `Read from its migrations on ${formatDay(list.seenAt)}; not seen running yet`;
    case 'none':
      return 'No dispatcher, so nothing is opened through a gateway';
    default:
      return 'Unknown: never seen running, and its migrations list none';
  }
};
