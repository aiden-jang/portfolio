import { photoRatio, type PhotoShape } from './state';

export function studioCrop(sourceWidth: number, sourceHeight: number, shape: PhotoShape) {
  const ratio = photoRatio(shape);
  const width = Math.min(sourceWidth, sourceHeight * ratio);
  const height = width / ratio;
  const factor = Math.min(1.6, 1440 / Math.max(width, height));
  return {
    width,
    height,
    outputWidth: Math.max(1, Math.round(width * factor)),
    outputHeight: Math.max(1, Math.round(height * factor)),
  };
}

export async function cropStudioPhoto(
  frame: Blob,
  shape: PhotoShape,
  position: { x: number; y: number },
): Promise<Blob> {
  const source = await createImageBitmap(frame);
  try {
    const { width, height, outputWidth, outputHeight } = studioCrop(
      source.width,
      source.height,
      shape,
    );
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image export is unavailable.');
    context.imageSmoothingQuality = 'high';
    context.drawImage(
      source,
      (source.width - width) * position.x,
      (source.height - height) * position.y,
      width,
      height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Image export failed.'))),
        'image/png',
      ),
    );
  } finally {
    source.close();
  }
}
