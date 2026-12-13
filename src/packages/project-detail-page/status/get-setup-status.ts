import type { SetupStageProbe } from '@/model';
import type { DetailStatus } from './detail-status';

/**
 * Setup tab dot: checking until probed, attention while any stage is not ready (web ADR 027).
 */
export const getSetupStatus = (probes: SetupStageProbe[] | undefined): DetailStatus => {
  if (!probes) return 'checking';
  return probes.every((probe) => probe.status === 'ready') ? 'ready' : 'attention';
};
