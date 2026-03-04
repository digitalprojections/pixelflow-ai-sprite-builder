
import React from 'react';
import { PixelFrame, Resolution } from '../types';
import { TRANSPARENT } from '../constants';

interface TimelineProps {
  frames: PixelFrame[];
  currentFrameIndex: number;
  setCurrentFrameIndex: (idx: number) => void;
  resolution: Resolution;
  onAddFrame: () => void;
  onDeleteFrame: (idx: number) => void;
  onAIInterpolate: () => void;
  isAIProcessing: boolean;
}

const Timeline: React.FC<TimelineProps> = ({
  frames,
  currentFrameIndex,
  setCurrentFrameIndex,
  resolution,
  onAddFrame,
  onDeleteFrame,
  onAIInterpolate,
  isAIProcessing
}) => {
  return (
    <div className="h-32 md:h-40 bg-slate-900 border-t border-slate-700 flex flex-col shrink-0">
      <div className="flex items-center px-4 md:px-6 py-2 border-b border-slate-800 gap-2 md:gap-4 overflow-x-auto whitespace-nowrap">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden xs:inline">Frames</span>
        <div className="flex-1"></div>
        <button 
          onClick={onAIInterpolate}
          disabled={isAIProcessing || frames.length < 2}
          className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-[8px] md:text-[10px] pixel-font px-3 md:px-4 py-1.5 md:py-2 rounded-full flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20"
        >
          {isAIProcessing ? (
            <i className="fas fa-circle-notch fa-spin"></i>
          ) : (
            <i className="fas fa-wand-magic-sparkles"></i>
          )}
          AI INTERP
        </button>
        <button 
          onClick={onAddFrame}
          className="bg-blue-600 hover:bg-blue-500 text-white text-[8px] md:text-[10px] pixel-font px-3 md:px-4 py-1.5 md:py-2 rounded-full flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
        >
          <i className="fas fa-plus"></i> NEW
        </button>
      </div>

      <div className="flex-1 overflow-x-auto flex items-center px-4 md:px-6 gap-3 py-2">
        {frames.map((frame, idx) => (
          <div 
            key={frame.id}
            className={`relative group shrink-0 w-16 h-16 md:w-24 md:h-24 rounded-lg border-2 transition-all cursor-pointer ${
              currentFrameIndex === idx ? 'border-blue-500 bg-slate-800 scale-105 shadow-xl' : 'border-slate-700 bg-slate-900 hover:border-slate-500'
            }`}
            onClick={() => setCurrentFrameIndex(idx)}
          >
            <div 
              className="w-full h-full p-0.5 md:p-1 overflow-hidden pointer-events-none"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${resolution}, 1fr)`,
                aspectRatio: '1/1',
              }}
            >
              {frame.data.map((row, y) => 
                row.map((color, x) => (
                  <div key={`${x}-${y}`} style={{ backgroundColor: color === TRANSPARENT ? 'transparent' : color }} />
                ))
              )}
            </div>
            
            <button 
              onClick={(e) => { e.stopPropagation(); onDeleteFrame(idx); }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 md:group-hover:opacity-100 transition-opacity text-[10px]"
            >
              <i className="fas fa-times"></i>
            </button>
            <div className="absolute bottom-0.5 left-0.5 text-[6px] md:text-[8px] pixel-font text-slate-500 bg-slate-900/80 px-0.5">
              #{idx + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
