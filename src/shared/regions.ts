import type { Game } from './games';

export type RegionName =
  `${Game}.journal` | 'eq2.offer' | 'ddo.dialog' | 'ddo.chat' | 'other.dialog' | 'other.name';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// x, y, w and h are fractions of the display size, so they survive DPI changes
export interface Region {
  displayId: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
