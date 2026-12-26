/** `called` is the API again, where it answers calls from its dispatcher. */
export type ProjectTier = 'api' | 'dispatcher' | 'called' | 'storage';

const TIERS: string[] = ['api', 'dispatcher', 'called', 'storage'] satisfies ProjectTier[];

/** `api:my-ops-tracker` → its project and tier. Hub, scheduler and gateway ids, and plain project ids, have no tier. */
export const parsePartId = (id: string): { ownerId: string; tier: ProjectTier | null } => {
  const [tier, ownerId] = id.split(':', 2);
  return ownerId && TIERS.includes(tier) ? { ownerId, tier: tier as ProjectTier } : { ownerId: id, tier: null };
};
