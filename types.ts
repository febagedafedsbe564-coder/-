export interface ImageJob {
  id: string; // Unique ID for key prop
  originalUrl: string; // Object URL for the original image
  croppedUrl: string | null; // Data URL after AI cropping
  extractedUrl: string | null; // Data URL after AI pattern extraction
  finalUpscaledUrl: string | null; // Data URL after AI upscaling
  status: 'queued' | 'cropping' | 'extracting' | 'upscaling' | 'done' | 'error';
  error: string | null;
  fileName: string; // Original file name for download
}
