
import React from 'react';
import { Tool, Resolution } from '../types';
import { PALETTE } from '../constants';

interface ToolbarProps {
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  resolution: Resolution;
  setResolution: (res: Resolution) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  activeTool, setActiveTool, 
  selectedColor, setSelectedColor,
  resolution, setResolution
}) => {
  return (
    <div className="w-full md:w-20 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-700 flex flex-row md:flex-col items-center p-3 md:py-6 gap-4 md:gap-6 shrink-0 overflow-x-auto overflow-y-hidden md:overflow-visible">
      {/* Tool Icons */}
      <div className="flex flex-row md:flex-col gap-2 md:gap-3 shrink-0">
        {[
          { id: 'brush', icon: 'fa-pencil' },
          { id: 'eraser', icon: 'fa-eraser' },
          { id: 'bucket', icon: 'fa-fill-drip' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTool(t.id as Tool)}
            className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center transition-all ${
              activeTool === t.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            <i className={`fas ${t.icon} text-lg md:text-xl`}></i>
          </button>
        ))}
      </div>

      <div className="hidden md:block w-10 h-[1px] bg-slate-700"></div>

      {/* Palette */}
      <div className="flex flex-row md:grid md:grid-cols-2 gap-2 p-1 md:p-2 overflow-x-auto md:overflow-visible shrink-0">
        {PALETTE.map(c => (
          <button
            key={c}
            onClick={() => setSelectedColor(c)}
            className={`w-6 h-6 md:w-6 md:h-6 shrink-0 rounded-sm border-2 transition-transform hover:scale-110 ${
              selectedColor === c ? 'border-white' : 'border-transparent'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
        <div className="relative w-6 h-6 shrink-0">
          <input 
            type="color" 
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-full h-full rounded-sm bg-gradient-to-tr from-red-500 via-green-500 to-blue-500 border border-white/20"></div>
        </div>
      </div>

      <div className="hidden md:block w-10 h-[1px] bg-slate-700"></div>

      {/* Resolution Selector */}
      <div className="flex flex-row md:flex-col gap-2 shrink-0 ml-auto md:ml-0">
        {[8, 16, 32].map(res => (
          <button
            key={res}
            onClick={() => setResolution(res as Resolution)}
            className={`text-[9px] md:text-[10px] pixel-font px-2 py-1.5 md:py-1 rounded border whitespace-nowrap ${
              resolution === res ? 'bg-slate-700 border-blue-500 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-500'
            }`}
          >
            {res}x{res}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;
