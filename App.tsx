import React, { useState, useEffect, useCallback } from 'react';
import { UploadArea } from './components/UploadArea';
import { ResultsView } from './components/ResultsView';
import { cropToGraphic, extractPattern, upscaleImage } from './services/geminiService';
import { ImageJob } from './types';
import { fileToBase64 } from './utils/imageProcessing';

const App: React.FC = () => {
  const [jobs, setJobs] = useState<ImageJob[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const processQueue = useCallback(async () => {
    const queuedJob = jobs.find(j => j.status === 'queued');
    if (!queuedJob || isProcessing) return;

    setIsProcessing(true);
    
    try {
      // Fetch blob and convert to base64 for the first step
      const blob = await fetch(queuedJob.originalUrl).then(r => r.blob());
      const file = new File([blob], queuedJob.fileName, { type: blob.type });
      const originalBase64 = await fileToBase64(file);

      // Stage 1: Cropping
      setJobs(prev => prev.map(j => j.id === queuedJob.id ? { ...j, status: 'cropping' } : j));
      const croppedImage = await cropToGraphic(originalBase64);
      setJobs(prev => prev.map(j => j.id === queuedJob.id ? { ...j, croppedUrl: croppedImage } : j));

      // Stage 2: Extracting
      setJobs(prev => prev.map(j => j.id === queuedJob.id ? { ...j, status: 'extracting' } : j));
      const extractedImage = await extractPattern(croppedImage);
      setJobs(prev => prev.map(j => j.id === queuedJob.id ? { ...j, extractedUrl: extractedImage } : j));

      // Stage 3: Upscaling
      setJobs(prev => prev.map(j => j.id === queuedJob.id ? { ...j, status: 'upscaling' } : j));
      const upscaledImage = await upscaleImage(extractedImage);

      // Done
      setJobs(prev => prev.map(j => j.id === queuedJob.id ? {
          ...j,
          status: 'done',
          finalUpscaledUrl: upscaledImage,
      } : j));

    } catch (err: any) {
        console.error("Processing error for job:", queuedJob.id, err);
        setJobs(prev => prev.map(j => j.id === queuedJob.id ? {
            ...j,
            status: 'error',
            error: err.message || "An AI processing stage failed."
        } : j));
    } finally {
        setIsProcessing(false);
    }
  }, [jobs, isProcessing]);

  useEffect(() => {
    const hasQueuedJobs = jobs.some(j => j.status === 'queued');
    if (hasQueuedJobs && !isProcessing) {
      processQueue();
    }
  }, [jobs, isProcessing, processQueue]);

  const handleImagesSelected = (files: File[]) => {
    const newJobs: ImageJob[] = files.map(file => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      originalUrl: URL.createObjectURL(file),
      fileName: file.name,
      croppedUrl: null,
      extractedUrl: null,
      finalUpscaledUrl: null,
      status: 'queued',
      error: null,
    }));
    setJobs(prev => [...prev, ...newJobs]);
  };

  const handleReset = () => {
    jobs.forEach(job => URL.revokeObjectURL(job.originalUrl));
    setJobs([]);
    setGlobalError(null);
    setIsProcessing(false);
  };
  
  const isProcessingSomeJob = jobs.some(j => ['queued', 'cropping', 'extracting', 'upscaling'].includes(j.status));


  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-900 to-black">
      
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 mb-4">
          T-Shirt Pattern Extractor
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          AI-powered 3-stage pipeline: Crop, Extract, and Upscale.
          <br />Supports batch processing for high-quality transparent PNGs.
        </p>
      </div>

      {/* Main Content Area */}
      <div className="w-full">
        {globalError && (
          <div className="max-w-xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-200 text-center">
            {globalError}
            <button onClick={() => setGlobalError(null)} className="ml-4 underline hover:text-white">Dismiss</button>
          </div>
        )}

        {jobs.length === 0 ? (
          <UploadArea onImagesSelected={handleImagesSelected} isProcessingSomeJob={isProcessingSomeJob} />
        ) : (
          <ResultsView jobs={jobs} onReset={handleReset} isProcessingSomeJob={isProcessingSomeJob} />
        )}
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-12 text-center text-slate-600 text-sm">
        <p>Powered by Google Gemini 2.5 Flash Image & React</p>
      </footer>
    </div>
  );
};

export default App;
