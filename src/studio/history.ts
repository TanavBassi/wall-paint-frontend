import type { Design } from './types';

export interface History {
  past: Design[];
  present: Design;
  future: Design[];
  /** Names the last change, so one slider drag is one undo step and not fifty. */
  lastKey?: string;
}

export type HistoryAction =
  | { type: 'change'; design: Design; key?: string }
  | { type: 'undo' }
  | { type: 'redo' };

const MAX_UNDO = 100;

export const startHistory = (present: Design): History => ({
  past: [],
  present,
  future: [],
});

export function historyReducer(
  state: History,
  action: HistoryAction,
): History {
  const { past, present, future } = state;
  switch (action.type) {
    case 'change': {
      const sameChange =
        action.key !== undefined && action.key === state.lastKey;
      return {
        past: sameChange ? past : [...past, present].slice(-MAX_UNDO),
        present: action.design,
        future: [],
        lastKey: action.key,
      };
    }
    case 'undo': {
      const previous = past.at(-1);
      if (!previous) return state;
      return {
        past: past.slice(0, -1),
        present: previous,
        future: [present, ...future],
      };
    }
    case 'redo': {
      const [next, ...rest] = future;
      if (!next) return state;
      return { past: [...past, present], present: next, future: rest };
    }
  }
}
