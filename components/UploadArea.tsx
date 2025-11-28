import React, { useRef, useState } from 'react';

interface UploadAreaProps {
  onImagesSelected: (files: File[]) => void;
  isProcessingSomeJob: boolean;
}

export const UploadArea: React.FC<UploadAreaProps> = ({ onImagesSelected, isProcessingSomeJob }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onImagesSelected(Array.from(files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessingSomeJob) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessingSomeJob) return;
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      // FIX: Explicitly type `file` as `File` to resolve TypeScript error.
      const imageFiles = Array.from(files).filter((file: File) => file.type.startsWith('image/'));
      if (imageFiles.length > 0) {
        onImagesSelected(imageFiles);
      }
    }
  };

  const handleClick = () => {
    if (!isProcessingSomeJob) {
        fileInputRef.current?.click();
    }
  }

  return (
    <div 
      className={`
        w-full max-w-2xl mx-auto h-96 border-4 border-dashed rounded-3xl flex flex-col items-center justify-center
        transition-all duration-300 ease-in-out
        ${isProcessingSomeJob 
          ? 'cursor-not-allowed opacity-60 bg-slate-800/20 border-slate-700' 
          : `cursor-pointer group ${isDragging 
              ? 'border-indigo-500 bg-indigo-900/20 scale-[1.02]' 
              : 'border-slate-700 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800'
            }`
        }
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*"
        multiple
        disabled={isProcessingSomeJob}
      />
      
      <div className="bg-slate-700 p-6 rounded-full mb-6 group-hover:scale-110 transition-transform duration-300">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      <h3 className="text-2xl font-semibold text-slate-200 mb-2">Upload T-Shirt Images</h3>
      <p className="text-slate-400 text-center max-w-sm">
        Drag & drop photos here, or click to browse.
        <br/><span className="text-xs text-slate-500 mt-2 block">Batch processing is supported</span>
      </p>
    </div>
  );
};