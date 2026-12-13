/** Setup stages from hub Express (hub-express ADR 040, web ADR 027). */

export type SetupStageId = 'repos' | 'database' | 'env' | 'gateway' | 'verify' | 'handoff';

export type SetupStageStatus = 'ready' | 'pending' | 'blocked' | 'failed';

export type SetupStageCheckStatus = 'pass' | 'warn' | 'fail' | 'pending' | 'skipped';

export type SetupStageCheck = {
  id: string;
  label: string;
  status: SetupStageCheckStatus;
  detail?: string;
};

export type SetupStageProbe = {
  stageId: SetupStageId;
  status: SetupStageStatus;
  summary: string;
  checks: SetupStageCheck[];
  blockedBy?: SetupStageId;
};

/** How to call a project from another device. Never contains secret values. */
export type SetupHandoff = {
  projectId: string;
  verified: boolean;
  baseUrl: string | null;
  urlPattern: string;
  header: string;
  secretSource: string;
  endpoints: { id: string; method: string; path: string; summary: string }[];
  sampleCurls: string[];
  allowedClientIps: string[];
  warnings: string[];
};

export type SetupHandoffTryResult = {
  ok: boolean;
  status: number | null;
  error: string | null;
  body: string;
};
