import type { SystemMapLayout } from '@/model';

const DRAFT_KEY = 'luckee-hub-system-map-unsaved-layout';

/** Arrangement that hub Express has not confirmed yet (client only); null when everything is saved. */
export const readSystemMapLayoutDraft = (): SystemMapLayout | null => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as SystemMapLayout) : null;
  } catch {
    return null;
  }
};

/** Keeps an unsaved arrangement across a refresh; null clears it once saved. */
export const writeSystemMapLayoutDraft = (layout: SystemMapLayout | null): void => {
  try {
    if (layout) localStorage.setItem(DRAFT_KEY, JSON.stringify(layout));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore quota / private mode
  }
};
