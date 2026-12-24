import type { Project } from '../api/types';

/**
 * A wall is plain data: the steps that mark it, and the paint on it.
 * It does not matter who made the steps. Today it is the user's hand; later it could be
 * automatic wall detection that returns the same kind of polygons.
 */
export type Wall = Project['walls'][number];
export type Step = Wall['steps'][number];
export type Paint = Wall['paint'];

export interface Design {
  name: string;
  walls: Wall[];
}

// The server's limits.
export const MAX_WALLS = 12;
export const MAX_STEPS = 500;
export const MAX_NAME = 80;

export const DEFAULT_PAINT: Paint = {
  type: 'solid',
  color1: '#93a586',
  color2: '#f1efe8',
  shape: 'stripes',
  finish: 'matte',
  opacity: 0.95,
  brightness: 1,
  scale: 1,
  angle: 0,
  split: 0.5,
};

export const newWall = (count: number): Wall => ({
  name: `Wall ${count + 1}`,
  steps: [],
  paint: DEFAULT_PAINT,
});
