import type { Design } from './types';

/** Unsaved work, kept in this browser so a refresh or an expired login does not lose it. */
const PREFIX = 'wall-paint-draft:';

export const draftKey = (
  userId: string,
  { photoId, designId }: { photoId: string; designId?: string },
) => `${PREFIX}${userId}:${designId ?? `new-${photoId}`}`;

export function readDraft(key: string): Design | undefined {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? 'null') as Design;
    return Array.isArray(draft?.walls) && draft.walls.length
      ? draft
      : undefined;
  } catch {
    return undefined;
  }
}

export function writeDraft(key: string, design: Design) {
  try {
    localStorage.setItem(key, JSON.stringify(design));
  } catch {
    // The browser's storage is full. The design can still be saved to the server.
  }
}

export const removeDraft = (key: string) => localStorage.removeItem(key);

/** On logout: the next person on this computer must not find them. */
export function removeAllDrafts() {
  for (const key of Object.keys(localStorage))
    if (key.startsWith(PREFIX)) localStorage.removeItem(key);
}
