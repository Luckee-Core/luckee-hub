/**
 * What a dispatcher passes these endpoints to. Every project dispatcher routes `/api/storage/*` to
 * storage and all other paths to the project's API. Takes `METHOD /path`.
 */
export const getAnsweringTiers = (endpoints: string[]): { api: boolean; storage: boolean } => {
  const isStorage = (endpoint: string): boolean => endpoint.includes(' /api/storage/');
  return { api: endpoints.some((endpoint) => !isStorage(endpoint)), storage: endpoints.some(isStorage) };
};
