
export type Resolution = 8 | 16 | 32;

export interface PixelFrame {
  id: string;
  data: string[][]; // 2D array of hex colors
}

export type Tool = 'brush' | 'eraser' | 'bucket';

export interface EditorState {
  frames: PixelFrame[];
  currentFrameIndex: number;
  resolution: Resolution;
  selectedColor: string;
  activeTool: Tool;
  isPlaying: boolean;
  fps: number;
}
