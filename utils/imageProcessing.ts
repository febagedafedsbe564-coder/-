/**
 * Converts a File object to a Base64 string.
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Strips the data:image/xyz;base64, prefix to get raw base64 data.
 */
export const cleanBase64 = (base64Data: string): string => {
  return base64Data.split(',')[1] || base64Data;
};

// FIX: Implement the missing `removeBackgroundColor` function to resolve the import error in RefineResult.tsx.
/**
 * Removes a target background color from an image using a tolerance level.
 * @param dataUrl The data URL of the image to process.
 * @param tolerance The color difference tolerance.
 * @param colorToRemove The hex code of the color to remove (e.g., '#FFFFFF').
 * @returns A promise that resolves with the data URL of the processed image with a transparent background.
 */
export const removeBackgroundColor = (
  dataUrl: string,
  tolerance: number,
  colorToRemove: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Could not get 2D canvas context.'));
      }
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
          ? {
              r: parseInt(result[1], 16),
              g: parseInt(result[2], 16),
              b: parseInt(result[3], 16),
            }
          : null;
      };

      const targetColor = hexToRgb(colorToRemove);
      if (!targetColor) {
        return reject(new Error('Invalid hex color format for colorToRemove.'));
      }

      const { r: tr, g: tg, b: tb } = targetColor;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const distance = Math.sqrt(
          Math.pow(r - tr, 2) +
          Math.pow(g - tg, 2) +
          Math.pow(b - tb, 2)
        );

        if (distance <= tolerance) {
          data[i + 3] = 0; // Set alpha to 0 for transparent
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (error) => reject(error);
    img.src = dataUrl;
  });
};
