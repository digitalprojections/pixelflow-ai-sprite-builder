
import React, { useRef, useEffect, useState } from 'react';
import { Resolution, Tool } from '../types';
import { TRANSPARENT } from '../constants';

interface PixelCanvasProps {
  resolution: Resolution;
  data: string[][];
  color: string;
  tool: Tool;
  onUpdate: (newData: string[][]) => void;
}

const PixelCanvas: React.FC<PixelCanvasProps> = ({ resolution, data, color, tool, onUpdate }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handlePixelAction = (x: number, y: number) => {
    if (x < 0 || x >= resolution || y < 0 || y >= resolution) return;
    const newData = data.map(row => [...row]);
    
    if (tool === 'brush') {
      if (newData[y][x] === color) return;
      newData[y][x] = color;
    } else if (tool === 'eraser') {
      if (newData[y][x] === TRANSPARENT) return;
      newData[y][x] = TRANSPARENT;
    } else if (tool === 'bucket') {
      const targetColor = data[y][x];
      const fillColor = color;
      if (targetColor === fillColor) return;

      const stack: [number, number][] = [[x, y]];
      while (stack.length > 0) {
        const [currX, currY] = stack.pop()!;
        if (currX < 0 || currX >= resolution || currY < 0 || currY >= resolution) continue;
        if (newData[currY][currX] !== targetColor) continue;

        newData[currY][currX] = fillColor;
        stack.push([currX + 1, currY], [currX - 1, currY], [currX, currY + 1], [currX, currY - 1]);
      }
    }
    onUpdate(newData);
  };

  const getCoordinatesFromEvent = (e: React.MouseEvent | React.TouchEvent | Touch) => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'clientX' in e ? e.clientX : e.clientX;
    const clientY = 'clientY' in e ? e.clientY : e.clientY;
    
    const x = Math.floor(((clientX - rect.left) / rect.width) * resolution);
    const y = Math.floor(((clientY - rect.top) / rect.height) * resolution);
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDrawing(true);
    const coords = getCoordinatesFromEvent(e);
    if (coords) handlePixelAction(coords.x, coords.y);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDrawing && tool !== 'bucket') {
      const coords = getCoordinatesFromEvent(e);
      if (coords) handlePixelAction(coords.x, coords.y);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDrawing(true);
    const coords = getCoordinatesFromEvent(e.touches[0]);
    if (coords) handlePixelAction(coords.x, coords.y);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDrawing && tool !== 'bucket') {
      const coords = getCoordinatesFromEvent(e.touches[0]);
      if (coords) handlePixelAction(coords.x, coords.y);
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDrawing(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  return (
    <div 
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="relative bg-slate-800 border-4 border-slate-700 shadow-2xl overflow-hidden cursor-crosshair select-none touch-none"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${resolution}, 1fr)`,
        width: 'min(80vh, 90vw)',
        aspectRatio: '1/1',
      }}
    >
      {data.map((row, y) => 
        row.map((pixelColor, x) => (
          <div
            key={`${x}-${y}`}
            className="border-[0.5px] border-slate-700/30 pointer-events-none"
            style={{
              backgroundColor: pixelColor === TRANSPARENT ? undefined : pixelColor,
              backgroundImage: pixelColor === TRANSPARENT ? 'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)' : 'none',
              backgroundSize: '8px 8px',
              backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px'
            }}
          />
        ))
      )}
    </div>
  );
};

export default PixelCanvas;
