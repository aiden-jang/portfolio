import { sheet, type StudioDraft } from './draft';
import { draw } from './sketch';

export function renderRoom(state: StudioDraft, art: HTMLImageElement, flower: HTMLImageElement) {
  const roomCanvas = document.createElement('canvas');
  roomCanvas.width = 1440;
  roomCanvas.height = 812;
  const c = roomCanvas.getContext('2d')!;
  const sketch = document.createElement('canvas');
  sketch.width = sheet.width;
  sketch.height = sheet.height;
  draw(sketch, state.strokes?.length ? state.strokes : null);
  function rect(color: string | CanvasGradient, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function castGlow(x: number, y: number, r: number, color: string) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    c.save();
    c.globalCompositeOperation = 'screen';
    rect(gradient, 0, 0, 1440, 812);
    c.restore();
  }

  const day = state.morning;
  c.imageSmoothingEnabled = false;
  c.drawImage(art, 0, 0, 1440, 812);
  if (day) {
    c.save();
    c.globalCompositeOperation = 'screen';
    rect('#f4cb8840', 0, 0, 1440, 812);
    c.restore();
    castGlow(934, 160, 660, '#fff2b183');
  }
  const grad = c.createLinearGradient(0, 66, 0, 345);
  grad.addColorStop(0, day ? '#9ac8df' : '#77628c');
  grad.addColorStop(0.51, day ? '#cce1e2' : '#ed9666');
  grad.addColorStop(1, day ? '#ffe9b4' : '#ffd28d');
  for (const [x, w] of [
    [740, 213],
    [984, 213],
  ])
    for (const [y, h] of [
      [71, 122],
      [223, 61],
    ]) {
      rect(grad, x, y, w, h);
    }
  c.drawImage(art, 1002, 193, 79, 30, 1071, 193, 79, 30);
  c.fillStyle = day ? '#fffbe3' : '#ffe3a3';
  c.fillRect(1080, 124, 69, 69);
  rect(day ? '#eaf4ff' : '#ffc99e', 776, 134, 50, 6);
  rect(day ? '#eaf4ff' : '#ffd8bc', 806, 140, 74, 5);
  rect(day ? '#eaf4ff' : '#ffdabb', 1008, 92, 47, 5);
  for (const [x, y] of [
    [794, 102],
    [911, 179],
    [1010, 152],
    [1164, 91],
    [924, 88],
    [889, 245],
    [819, 266],
  ]) {
    rect('#fff9cb', x, y, 5, 5);
    if (x === 924 || x === 1010) {
      rect('#ffeaca', x - 6, y + 1, 17, 2);
      rect('#ffeaca', x + 1, y - 6, 2, 17);
    }
  }
  rect('#5d4042a6', 310, 145, 250, 151);
  rect('#503124', 297, 110, 253, 178);
  rect('#c88d52', 304, 117, 239, 162);
  rect('#e2b476', 304, 117, 239, 6);
  rect('#6d462d', 317, 130, 213, 135);
  rect('#fff3da', 323, 136, 201, 123);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(sketch, 323, 136, 201, 123);
  const [w, h] = [
    [129, 268],
    [98, 270],
    [133, 240],
  ][state.flower];
  castGlow(847, 257, 176, day ? '#fffadd66' : '#ffc57980');
  c.save();
  c.shadowColor = '#6535258c';
  c.shadowBlur = 5;
  c.shadowOffsetY = 7;
  c.drawImage(flower, 847 - w / 2, 378 - h, w, h);
  c.restore();
  rect('#553728', 817, 366, 60, 44);
  rect('#533127', 812, 360, 70, 18);
  rect('#bf573b', 822, 375, 50, 29);
  rect('#ef8a51', 816, 365, 62, 9);
  rect('#f8b776', 821, 365, 26, 4);
  rect('#e3774c', 827, 378, 15, 23);
  rect('#dfb878', 825, 388, 44, 4);
  rect('#5835233a', 825, 409, 72, 5);
  c.save();
  c.globalCompositeOperation = 'multiply';
  const shade = c.createLinearGradient(30, 0, 1410, 780);
  shade.addColorStop(0, day ? '#d4cfda' : '#a48ba8');
  shade.addColorStop(0.45, day ? '#fffdf4' : '#f5dfcc');
  shade.addColorStop(0.72, '#faf1e9');
  shade.addColorStop(1, day ? '#eacfbf' : '#bea39d');
  rect(shade, 0, 0, 1440, 812);
  c.restore();
  c.save();
  c.globalCompositeOperation = 'screen';
  const beam = c.createLinearGradient(818, 0, 496, 512);
  beam.addColorStop(0, '#ffca853b');
  beam.addColorStop(1, '#ffb97300');
  for (const [x, width] of [
    [750, 210],
    [980, 200],
  ]) {
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(x, 225);
    c.lineTo(x + width, 225);
    c.lineTo(x + width - 465, 803);
    c.lineTo(x - 465, 803);
    c.fill();
  }
  c.restore();
  castGlow(1092, 181, 350, day ? '#ffffd590' : '#ffb9508c');
  castGlow(703, 438, 398, day ? '#fff2e122' : '#ff874423');
  castGlow(425, 184, 190, '#ffcd7a3f');
  if (state.pets) {
    c.fillStyle = '#ed5844';
    c.fill(
      new Path2D(
        'M732 470 L708 449 L708 435 L715 428 L725 428 L732 435 L739 428 L749 428 L756 435 L756 449 Z',
      ),
    );
  }

  return roomCanvas;
}
