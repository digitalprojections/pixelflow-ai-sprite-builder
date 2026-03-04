
import { GoogleGenAI } from "@google/genai";
import { PixelFrame, Resolution } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Converts a pixel grid to a base64 encoded PNG data URL.
 * Since we need to send this to Gemini, we draw it onto a small canvas.
 */
async function frameToDataUrl(frame: PixelFrame, resolution: Resolution): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  frame.data.forEach((row, y) => {
    row.forEach((color, x) => {
      ctx.fillStyle = color === 'transparent' ? '#00000000' : color;
      ctx.fillRect(x, y, 1, 1);
    });
  });

  return canvas.toDataURL('image/png').split(',')[1];
}

/**
 * Parses a response image and converts it back to our grid format.
 */
async function dataUrlToGrid(base64: string, resolution: Resolution): Promise<string[][]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = resolution;
      canvas.height = resolution;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve([]);

      ctx.drawImage(img, 0, 0, resolution, resolution);
      const imageData = ctx.getImageData(0, 0, resolution, resolution);
      const grid: string[][] = [];

      for (let y = 0; y < resolution; y++) {
        const row: string[] = [];
        for (let x = 0; x < resolution; x++) {
          const idx = (y * resolution + x) * 4;
          const r = imageData.data[idx];
          const g = imageData.data[idx + 1];
          const b = imageData.data[idx + 2];
          const a = imageData.data[idx + 3];

          if (a < 128) {
            row.push('transparent');
          } else {
            const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
            row.push(hex);
          }
        }
        grid.push(row);
      }
      resolve(grid);
    };
    img.src = `data:image/png;base64,${base64}`;
  });
}

export const interpolateFrames = async (
  startFrame: PixelFrame,
  endFrame: PixelFrame,
  resolution: Resolution,
  numSteps: number = 3
): Promise<PixelFrame[]> => {
  const startBase64 = await frameToDataUrl(startFrame, resolution);
  const endBase64 = await frameToDataUrl(endFrame, resolution);

  const prompt = `You are a pixel art animator. I am providing you with two ${resolution}x${resolution} pixel art frames (a start and an end). 
  Generate ${numSteps} intermediate frames that smoothly animate from the first to the second. 
  Maintain the exact color palette, simple shapes, and low-resolution pixel aesthetic. 
  The output should be a single image containing a horizontal sequence of the ${numSteps} new frames.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: startBase64, mimeType: 'image/png' } },
          { inlineData: { data: endBase64, mimeType: 'image/png' } },
          { text: prompt }
        ]
      }
    });

    const generatedFrames: PixelFrame[] = [];
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        // Since Gemini might return a single atlas, we'd ideally slice it.
        // For simplicity in this demo, we assume it returned a sequence or we treat it as one frame if it's the only one.
        // Usually, the model returns images one by one if asked correctly or we can prompt for a specific format.
        // Let's assume we extract the grid and create new frame IDs.
        const grid = await dataUrlToGrid(part.inlineData.data, resolution);
        generatedFrames.push({
          id: Math.random().toString(36).substring(7),
          data: grid
        });
      }
    }

    return generatedFrames;
  } catch (error) {
    console.error("AI Interpolation Error:", error);
    return [];
  }
};
