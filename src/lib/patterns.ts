import type { PatternShape } from '../api/types';

/** The drawn shapes repeat this square. The first colour is behind, the second draws the path. */
export const TILE = 40;

export const PATTERN_PATHS: Record<Exclude<PatternShape, 'image'>, string> = {
  stripes: 'M20 0H40V40H20Z',
  checks: 'M0 0H20V20H0ZM20 20H40V40H20Z',
  diamonds: 'M20 2L38 20L20 38L2 20Z',
  dots: 'M20 11a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z',
  chevron: 'M0 20L20 0L40 20V36L20 16L0 36Z',
};

export const SHAPE_NAMES: Record<PatternShape, string> = {
  stripes: 'Stripes',
  checks: 'Checks',
  diamonds: 'Diamonds',
  dots: 'Dots',
  chevron: 'Chevron',
  image: 'Picture',
};
