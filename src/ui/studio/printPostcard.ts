export const cardWidth = 1800;
export const cardHeight = 1300;
const noteWidth = 1280;

function writeNote(paper: CanvasRenderingContext2D, note: string) {
  const words = note.trim().split(/\s+/);
  for (let size = 63; size >= 23; size--) {
    paper.font = `430 ${size}px Fraunces, Georgia, serif`;
    const lines = [''];
    for (const word of words) {
      const last = lines.length - 1;
      const candidate = lines[last] ? lines[last] + ' ' + word : word;
      if (lines[last] && paper.measureText(candidate).width > noteWidth) lines.push(word);
      else lines[last] = candidate;
    }
    if (
      size === 23 ||
      (lines.length <= 2 && lines.every((line) => paper.measureText(line).width <= noteWidth))
    ) {
      const baseline = lines.length === 1 ? 1158 : 1119;
      lines.forEach((line, i) => paper.fillText(line, 68, baseline + i * 78, noteWidth));
      return;
    }
  }
}

function stamp(paper: CanvasRenderingContext2D) {
  paper.save();
  paper.translate(1585, 1121);
  paper.rotate(-0.24);
  paper.strokeStyle = paper.fillStyle = '#b2432c';
  paper.lineWidth = 4;
  for (const radius of [121, 111, 66]) {
    paper.beginPath();
    paper.arc(0, 0, radius, 0, Math.PI * 2);
    paper.stroke();
  }
  paper.font = '600 26px Mono, GeistMono, monospace';
  paper.textAlign = 'center';
  paper.textBaseline = 'middle';
  function curved(text: string, offset: number) {
    for (let i = 0; i < text.length; i++) {
      paper.save();
      paper.rotate((i - text.length / 2 + 0.5) * 0.193 + offset);
      paper.fillText(text[i], 0, -89);
      paper.restore();
    }
  }
  curved('BEAN’S ROOM', 0);
  curved('AJ STUDIO', Math.PI);
  for (const [x, y, width, height, angle] of [
    [0, 14, 33, 23, 0],
    [-37, -8, 9, 13, -0.45],
    [-14, -26, 10, 15, -0.23],
    [14, -26, 10, 15, 0.23],
    [37, -8, 9, 13, 0.45],
    [-88, 0, 4, 4, 0],
    [88, 0, 4, 4, 0],
  ]) {
    paper.beginPath();
    paper.ellipse(x, y, width, height, angle, 0, 2 * Math.PI);
    paper.fill();
  }
  paper.restore();
}

function grain(paper: CanvasRenderingContext2D) {
  let seed = 81;
  const next = () => (seed = (seed * 16807) % 2147483647);
  for (let i = 0; i < 34000; i++) {
    paper.fillStyle = i % 2 ? '#ffffff15' : '#7451330d';
    paper.fillRect(next() % cardWidth, next() % cardHeight, 2, 2);
  }
}

export async function printPostcard(
  card: HTMLCanvasElement,
  room: HTMLCanvasElement,
  note: string,
) {
  const paper = card.getContext('2d');
  if (!paper) throw new Error('Postcard drawing is unavailable.');
  paper.fillStyle = '#fbf3e2';
  paper.fillRect(0, 0, cardWidth, cardHeight);
  paper.imageSmoothingEnabled = false;
  paper.drawImage(room, 46, 46, 1708, 963);
  paper.fillStyle = '#312839';
  writeNote(paper, note);
  stamp(paper);
  grain(paper);
  const png = await new Promise<Blob | null>((resolve) => card.toBlob(resolve, 'image/png'));
  if (png) return png;
  // Some WebKit views expose toBlob but return null for a readable canvas.
  const { encodePostcardPng } = await import('./postcardPng');
  return encodePostcardPng(paper.getImageData(0, 0, cardWidth, cardHeight));
}
