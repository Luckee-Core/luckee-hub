import type { SystemMapProject } from '@/model';

export type DispatcherState = {
  label: string;
  tone: 'running' | 'stopped' | 'problem' | 'none';
};

/** What the dispatcher cell of a project row says. */
export const getDispatcherState = (project: SystemMapProject): DispatcherState => {
  if (!project.hasDispatcher) return { label: 'direct', tone: 'none' };
  if (project.isRegistered === false) return { label: 'not registered', tone: 'problem' };
  const service = project.studioServices.find((row) => row.tier === 'dispatcher');
  if (!service) return { label: 'unknown', tone: 'problem' };
  if (service.status === 'healthy') return { label: 'running', tone: 'running' };
  return { label: service.status, tone: service.status === 'stopped' ? 'stopped' : 'problem' };
};
