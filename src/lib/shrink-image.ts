'use client';

/**
 * Shrinks large photos in the browser before upload so they stay under hosting
 * request limits (Vercel accepts up to 4.5 MB per request). Small files and GIFs
 * are sent unchanged; the server still optimizes every image.
 */
export async function shrinkImage(file: File, maxBytes = 3.5 * 1024 * 1024, maxSide = 2400): Promise<File> {
  if (file.size <= maxBytes || file.type === 'image/gif' || typeof createImageBitmap === 'undefined') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    for (const q of [0.9, 0.8, 0.7]) {
      const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/webp', q));
      if (blob && blob.size <= maxBytes) return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
    }
  } catch {}
  return file;
}
