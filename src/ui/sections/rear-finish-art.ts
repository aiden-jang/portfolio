const artwork = import.meta.glob('../../../wing-art/*/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>;
export const lastFrame = 12;
export const formats = {
  short: '(max-width: 599px) and (max-height: 779px)',
  phone: '(max-width: 599px)',
};

export function framePath(size: string, frame: number) {
  return artwork[`../../../wing-art/${size}-rear/${frame}.jpg`];
}
