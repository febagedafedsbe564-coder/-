import React, { useEffect, useState, useCallback } from 'react';
import { removeBackgroundColor } from '../utils/imageProcessing';

interface RefineResultProps {
  originalImage: string;
  aiGeneratedImage: string;
  onReset: () => void;
}

export const RefineResult: React.FC<RefineResultProps> = ({
  originalImage,
  aiGeneratedImage,
  onReset
}) => {
  const [tolerance, setTolerance] = useState<number>(15);
  const [processedImage, setProcessedImage] = useState<string>(aiGeneratedImage);
  const [isProcessing, setIsProcessing] = useState(false);

  const applyTransparency = useCallback(async () => {
    setIsProcessing(true);
    try {
      // Remove white background (most common output from Gemini for isolated objects)
      const result = await removeBackgroundColor(aiGeneratedImage, tolerance, '#FFFFFF');
      setProcessedImage(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  }, [aiGeneratedImage, tolerance]);

  // Debounce the slider input
  useEffect(() => {
    const timer = setTimeout(() => {
      applyTransparency();
    }, 300);
    return () => clearTimeout(timer);
  }, [tolerance, applyTransparency]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = 'extracted-pattern.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in pb-12">
      
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg">
        <button 
          onClick={onReset}
          className="flex items-center text-slate-400 hover:text-white transition-colors mb-4 md:mb-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Upload New Image
        </button>

        <div className="flex items-center gap-6">
           <div className="flex flex-col items-end">
              <label className="text-xs font-semibold text-indigo-400 mb-1 uppercase tracking-wider">
                Background Removal Tolerance
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">Low</span>
                <input 
                  type="range" 
                  min="1" 
                  max="50" 
                  value={tolerance} 
                  onChange={(e) => setTolerance(parseInt(e.target.value))}
                  className="w-48 h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <span className="text-xs text-slate-500">High</span>
              </div>
           </div>
           
           <button
            onClick={handleDownload}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform active:scale-95 transition-all flex items-center"
           >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
             </svg>
             Download PNG
           </button>
        </div>
      </div>

      {/* Comparison View */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Original */}
        <div className="flex flex-col gap-2">
          <h4 className="text-slate-400 font-medium ml-2">Original T-Shirt</h4>
          <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 h-[500px] shadow-2xl">
            <img 
              src={originalImage} 
              alt="Original" 
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Processed Result */}
        <div className="flex flex-col gap-2">
          <h4 className="text-indigo-400 font-medium ml-2 flex items-center justify-between">
            <span>Extracted Pattern (PNG)</span>
            {isProcessing && <span className="text-xs animate-pulse text-indigo-300">Refining...</span>}
          </h4>
          <div className="relative rounded-2xl overflow-hidden border border-indigo-500/50 h-[500px] shadow-2xl checkerboard">
             <img 
              src={processedImage} 
              alt="Processed" 
              className="w-full h-full object-contain relative z-10"
            />
            {/* Download Overlay hint */}
            <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur text-white text-xs px-3 py-1 rounded-full pointer-events-none z-20">
               Transparency Active
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
