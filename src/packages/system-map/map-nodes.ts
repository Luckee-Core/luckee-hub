/** Parts drawn in the left lanes instead of as project rows. */
export const NODE_IDS = {
  coordinator: 'coordinator',
  hub: 'luckee-hub',
  codeControl: 'code-control',
  scheduler: 'local-scheduler',
  mainGateway: 'on-device-dispatcher',
  expressGateway: 'on-device-express-dispatcher',
} as const;

/** Hub catalog ids drawn as a lane box, so they get no project row. Every other project is a row. */
export const LANE_ONLY_IDS: string[] = [NODE_IDS.scheduler, NODE_IDS.mainGateway, NODE_IDS.expressGateway];

export const NODE_NAMES: Record<string, string> = {
  [NODE_IDS.coordinator]: 'Coordinator',
  [NODE_IDS.hub]: 'Luckee Hub',
  [NODE_IDS.scheduler]: 'Local Scheduler',
  [NODE_IDS.mainGateway]: 'Main gateway',
  [NODE_IDS.expressGateway]: 'App-to-app gateway',
};

export const NODE_NOTES: Record<string, string> = {
  [NODE_IDS.coordinator]: 'Planned: the part that will be in control of it all. Nothing is built yet, so its only lines are the planned ones you draw.',
  [NODE_IDS.hub]: 'Clones, sets up, starts and stops projects on this Mac. Reads the project list from Code Control.',
  [NODE_IDS.codeControl]: 'Defines a project, its repos and its data model, then delivers the code and registers its dispatcher.',
  [NODE_IDS.scheduler]: 'Runs jobs on a schedule and opens an Ops Tracker ticket when one fails.',
  [NODE_IDS.mainGateway]: 'Carries storage traffic to project dispatchers, and starts and stops those dispatchers on the studio Mac.',
  [NODE_IDS.expressGateway]: 'Carries calls from one app to another, only for routes a project has opened to other apps. It hands the call to that project\'s dispatcher, never to storage, and asks the main gateway to start a dispatcher that is not running.',
};
