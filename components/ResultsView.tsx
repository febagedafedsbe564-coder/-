import React from 'react';
import { ImageJob } from '../types';

// ResultCard is a self-contained unit for displaying and interacting with a single image job.
const ResultCard: React.FC<{
    job: ImageJob;
}> = ({ job }) => {

    const handleDownload = () => {
        if (!job.finalUpscaledUrl) return;
        const link = document.createElement('a');
        link.href = job.finalUpscaledUrl;
        const baseName = job.fileName.split('.').slice(0, -1).join('.');
        link.download = `${baseName}-pattern-upscaled.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const StatusIndicator = () => {
        switch (job.status) {
            case 'cropping': return <div className="text-xs text-indigo-400 animate-pulse">Cropping...</div>;
            case 'extracting': return <div className="text-xs text-indigo-400 animate-pulse">Extracting...</div>;
            case 'upscaling': return <div className="text-xs text-indigo-400 animate-pulse">Upscaling...</div>;
            case 'done': return <div className="text-xs text-green-400">Ready</div>;
            case 'queued': return <div className="text-xs text-slate-400">Queued</div>;
            case 'error': return <div className="text-xs text-red-400 truncate" title={job.error || 'Unknown Error'}>Error</div>;
            default: return null;
        }
    };
    
    return (
        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-lg overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-4 py-2 bg-slate-900/50 flex justify-between items-center">
                <p className="text-sm text-slate-300 truncate pr-4" title={job.fileName}>{job.fileName}</p>
                <StatusIndicator />
            </div>

            {/* Image Display */}
            <div className="aspect-square checkerboard relative flex items-center justify-center p-2">
                {job.status !== 'done' && job.status !== 'error' ? (
                     <div className="relative w-12 h-12">
                        <div className="absolute inset-0 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                     </div>
                ) : job.finalUpscaledUrl ? (
                    <img src={job.finalUpscaledUrl} alt="Processed pattern" className="max-w-full max-h-full object-contain" />
                ) : job.error ? (
                    <div className="p-4 text-center text-red-300 text-sm">{job.error}</div>
                ) : null}
            </div>
            
            {/* Controls */}
            <div className="p-4 border-t border-slate-700/50">
                 <button
                    onClick={handleDownload}
                    disabled={!job.finalUpscaledUrl || job.status !== 'done'}
                    className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg shadow-lg transform active:scale-95 transition-all flex items-center justify-center disabled:bg-slate-600 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                     <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                     </svg>
                    Download PNG
                </button>
            </div>
        </div>
    );
};


// The main view that orchestrates the display of all result cards.
export const ResultsView: React.FC<{
    jobs: ImageJob[];
    onReset: () => void;
    isProcessingSomeJob: boolean;
}> = ({ jobs, onReset, isProcessingSomeJob }) => {

    const handleDownloadAll = () => {
        jobs.forEach(job => {
            if (job.status === 'done' && job.finalUpscaledUrl) {
                const link = document.createElement('a');
                link.href = job.finalUpscaledUrl;
                const baseName = job.fileName.split('.').slice(0, -1).join('.');
                link.download = `${baseName}-pattern-upscaled.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        });
    };

    const processedJobsCount = jobs.filter(j => j.status === 'done' || j.status === 'error').length;
    const downloadableJobsCount = jobs.filter(j => j.status === 'done' && j.finalUpscaledUrl).length;

    return (
        <div className="w-full max-w-7xl mx-auto animate-fade-in pb-12">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg gap-4">
                <button
                    onClick={onReset}
                    className="flex items-center text-slate-400 hover:text-white transition-colors py-2 px-4 rounded-lg hover:bg-slate-700"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414l-3-3z" clipRule="evenodd" />
                    </svg>
                    Start Over
                </button>

                <div className="text-center">
                    <h3 className="text-lg font-semibold text-white">
                        {isProcessingSomeJob ? 'Processing...' : 'Processing Complete'}
                    </h3>
                    <p className="text-sm text-slate-400">{processedJobsCount} of {jobs.length} jobs processed</p>
                </div>

                <button
                    onClick={handleDownloadAll}
                    disabled={downloadableJobsCount === 0 || isProcessingSomeJob}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all flex items-center disabled:bg-slate-600 disabled:cursor-not-allowed"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                        <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
                    </svg>
                    Download All ({downloadableJobsCount})
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {jobs.map(job => (
                    <ResultCard key={job.id} job={job} />
                ))}
            </div>
        </div>
    );
};
