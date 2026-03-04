
import { PixelFrame, Resolution } from './types';

export const INITIAL_COLOR = '#3b82f6';
export const TRANSPARENT = 'transparent';

export const createEmptyFrame = (resolution: Resolution): PixelFrame => ({
  id: Math.random().toString(36).substring(7),
  data: Array(resolution).fill(null).map(() => Array(resolution).fill(TRANSPARENT))
});

export const PALETTE = [
  '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', 
  '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080',
  '#a52a2a', '#808080', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'
];
