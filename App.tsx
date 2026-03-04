
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Resolution, Tool, PixelFrame } from './types';
import { createEmptyFrame, INITIAL_COLOR, TRANSPARENT } from './constants';
import Toolbar from './components/Toolbar';
import PixelCanvas from './components/PixelCanvas';
import Timeline from './components/Timeline';
import { interpolateFrames } from './services/geminiService';

const App: React.FC = () => {
  const [frames, setFrames] = useState<PixelFrame[]>([createEmptyFrame(16)]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [resolution, setResolution] = useState<Resolution>(16);
  const [selectedColor, setSelectedColor] = useState(INITIAL_COLOR);
  const [activeTool, setActiveTool] = useState<Tool>('brush');
  const [isPlaying, setIsPlaying] = useState(false);
  const [fps, setFps] = useState(8);
  const [isAIProcessing, setIsAIProcessing] = useState(false);

  const previewFrameIndex = useRef(0);
  const animationTimer = useRef<number | null>(null);

  const handleUpdateFrame = (newData: string[][]) => {
    const updatedFrames = [...frames];
    updatedFrames[currentFrameIndex] = {
      ...updatedFrames[currentFrameIndex],
      data: newData
    };
    setFrames(updatedFrames);
  };

  const handleAddFrame = () => {
    const newFrame = createEmptyFrame(resolution);
    setFrames([...frames, newFrame]);
    setCurrentFrameIndex(frames.length);
  };

  const handleDeleteFrame = (idx: number) => {
    if (frames.length === 1) return;
    const newFrames = frames.filter((_, i) => i !== idx);
    setFrames(newFrames);
    setCurrentFrameIndex(Math.max(0, idx - 1));
  };

  const handleResolutionChange = (res: Resolution) => {
    if (confirm("Changing resolution will clear current progress. Continue?")) {
      setResolution(res);
      setFrames([createEmptyFrame(res)]);
      setCurrentFrameIndex(0);
    }
  };

  const handleAIInterpolate = async () => {
    if (frames.length < 2) return;
    setIsAIProcessing(true);
    
    const start = frames[currentFrameIndex];
    const end = frames[(currentFrameIndex + 1) % frames.length];
    
    const intermediate = await interpolateFrames(start, end, resolution, 3);
    
    if (intermediate.length > 0) {
      const newFrames = [...frames];
      newFrames.splice(currentFrameIndex + 1, 0, ...intermediate);
      setFrames(newFrames);
    } else {
      alert("AI failed to generate frames. Please try again.");
    }
    
    setIsAIProcessing(false);
  };

  const exportSpriteSheet = () => {
    const canvas = document.createElement('canvas');
    canvas.width = resolution * frames.length;
    canvas.height = resolution;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    frames.forEach((frame, idx) => {
      frame.data.forEach((row, y) => {
        row.forEach((color, x) => {
          if (color !== TRANSPARENT) {
            ctx.fillStyle = color;
            ctx.fillRect(idx * resolution + x, y, 1, 1);
          }
        });
      });
    });

    const link = document.createElement('a');
    link.download = `pixel-sprite-${resolution}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  useEffect(() => {
    if (isPlaying) {
      const interval = 1000 / fps;
      const animate = () => {
        previewFrameIndex.current = (previewFrameIndex.current + 1) % frames.length;
        setCurrentFrameIndex(previewFrameIndex.current);
        animationTimer.current = window.setTimeout(animate, interval);
      };
      animationTimer.current = window.setTimeout(animate, interval);
    } else {
      if (animationTimer.current) clearTimeout(animationTimer.current);
    }
    return () => {
      if (animationTimer.current) clearTimeout(animationTimer.current);
    };
  }, [isPlaying, fps, frames.length]);

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      {/* Header */}
      <header className="h-14 md:h-16 bg-slate-900 border-b border-slate-700 flex items-center px-4 md:px-6 justify-between shrink-0">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <i className="fas fa-layer-group text-white text-sm md:text-xl"></i>
          </div>
          <div>
            <h1 className="pixel-font text-[10px] md:text-sm text-white tracking-tighter">PixelFlow AI</h1>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest hidden xs:block">Sprite Builder</p>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <div className="flex items-center bg-slate-800 rounded-full px-3 md:px-4 py-1 gap-2 md:gap-4">
             <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`transition-colors ${isPlaying ? 'text-red-500' : 'text-green-500'}`}
             >
               <i className={`fas ${isPlaying ? 'fa-stop' : 'fa-play'} text-xs md:text-sm`}></i>
             </button>
             <div className="flex items-center gap-2">
               <span className="text-[8px] pixel-font text-slate-500 hidden sm:inline">FPS:</span>
               <input 
                 type="range" min="1" max="24" value={fps} 
                 onChange={(e) => setFps(parseInt(e.target.value))}
                 className="w-16 md:w-24 accent-blue-500"
               />
               <span className="text-[8px] pixel-font text-slate-400 w-3 md:w-4">{fps}</span>
             </div>
          </div>

          <button 
            onClick={exportSpriteSheet}
            className="bg-white hover:bg-slate-200 text-slate-900 text-[8px] md:text-[10px] pixel-font px-3 md:px-6 py-2 rounded-full transition-all shadow-lg active:scale-95"
          >
            EXPORT
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        <Toolbar 
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          selectedColor={selectedColor}
          setSelectedColor={setSelectedColor}
          resolution={resolution}
          setResolution={handleResolutionChange}
        />

        <main className="flex-1 bg-slate-950 grid-bg relative flex items-center justify-center p-4 md:p-8 overflow-auto">
          <PixelCanvas 
            resolution={resolution}
            data={frames[currentFrameIndex].data}
            color={selectedColor}
            tool={activeTool}
            onUpdate={handleUpdateFrame}
          />

          {/* Tips Overlay - Hidden on very small screens */}
          <div className="absolute top-4 right-4 flex flex-col gap-3 max-w-[180px] md:max-w-xs pointer-events-none hidden sm:flex">
            <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-3 md:p-4 rounded-xl shadow-2xl">
              <h3 className="text-blue-400 text-[8px] md:text-[10px] pixel-font mb-2">Editor</h3>
              <ul className="text-[10px] md:text-xs text-slate-400 space-y-1">
                <li><span className="text-slate-200 font-bold">Draw:</span> Click/Touch & Drag</li>
                <li><span className="text-slate-200 font-bold">Grid:</span> {resolution}x{resolution}</li>
              </ul>
            </div>
          </div>
        </main>
      </div>

      <Timeline 
        frames={frames}
        currentFrameIndex={currentFrameIndex}
        setCurrentFrameIndex={setCurrentFrameIndex}
        resolution={resolution}
        onAddFrame={handleAddFrame}
        onDeleteFrame={handleDeleteFrame}
        onAIInterpolate={handleAIInterpolate}
        isAIProcessing={isAIProcessing}
      />
    </div>
  );
};

export default App;
