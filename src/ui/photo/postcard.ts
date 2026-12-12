export type PrintDetails = { car: string; view: string; credit: string };

export function printLayout(photoWidth: number, photoHeight: number) {
  const portrait = photoHeight >= photoWidth;
  const scale = photoWidth / (portrait ? 624 : 1440);
  const pad = Math.round((portrait ? 22 : 24) * scale);
  const caption = Math.round((portrait ? 124 : 103) * scale);
  return {
    portrait,
    pad,
    caption,
    unit: (portrait ? 19 : 20) * scale,
    width: photoWidth + pad * 2,
    height: photoHeight + pad + caption,
  };
}

type Layout = ReturnType<typeof printLayout>;
export const paper = '#edece4';

export function paintCaption(
  ctx: CanvasRenderingContext2D,
  { portrait, width, pad, unit, caption }: Layout,
  { car, view, credit }: PrintDetails,
) {
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, caption);
  const available = width - pad * 2;
  function line(field: 'car' | 'view' | 'credit', size: number, y: number, maxWidth: number) {
    const title = field === 'car';
    const muted = field === 'credit';
    const right = muted || (!portrait && !title);
    ctx.font = `${title ? 530 : 460} ${size * unit}px Geist, sans-serif`;
    ctx.letterSpacing = `${(title ? -0.055 : -0.02) * size * unit}px`;
    ctx.textAlign = right ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = muted ? '#52524d' : '#191a18';
    ctx.fillText({ car, view, credit }[field], right ? width - pad : pad, y, maxWidth);
  }
  if (portrait) {
    line('car', 1.84, unit * 2.18, available);
    // Reserve space for the credit even when a camera or exhibit has a long name.
    ctx.font = `460 ${unit * 0.95}px Geist, sans-serif`;
    ctx.letterSpacing = '0px';
    const creditWidth = Math.min(available * 0.54, ctx.measureText(credit).width + unit * 0.3);
    line('view', 1, unit * 4.54, available - creditWidth - unit);
    line('credit', 0.95, caption - unit * 1.86, creditWidth);
  } else {
    line('car', 2.08, caption / 2, available * 0.57);
    line('view', 1, caption / 2 - unit * 0.63, available * 0.4);
    line('credit', 0.88, caption / 2 + unit * 0.69, available * 0.4);
  }
}

export async function makePostcard(
  blob: Blob,
  car: string,
  finish: string,
  credit = 'AJ / aidenjang.com',
): Promise<File> {
  const image = new Image(),
    url = URL.createObjectURL(blob);
  try {
    image.src = url;
    await image.decode();
    await document.fonts.ready;
    const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.round(image.naturalWidth * scale);
    const height = Math.round(image.naturalHeight * scale);
    const layout = printLayout(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = layout.width;
    canvas.height = layout.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image export is unavailable.');
    context.fillStyle = paper;
    context.fillRect(0, 0, layout.width, layout.height);
    context.drawImage(image, layout.pad, layout.pad, width, height);
    context.translate(0, height + layout.pad);
    paintCaption(context, layout, { car, view: finish, credit });
    const output = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) =>
          result ? resolve(result) : reject(new Error('Image export failed. Try again.')),
        'image/png',
      ),
    );
    return new File([output], `showroom-${car.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, {
      type: 'image/png',
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadPhoto(file: File) {
  const url = URL.createObjectURL(file),
    link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}
