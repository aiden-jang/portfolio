import { zlibSync } from 'three/examples/jsm/libs/fflate.module.js';

function chunk(type: string, bytes: Uint8Array) {
  const output = new Uint8Array(bytes.length + 12);
  const view = new DataView(output.buffer);
  view.setUint32(0, bytes.length);
  output.set(new TextEncoder().encode(type), 4);
  output.set(bytes, 8);
  // PNG checksums cover the four-byte chunk type and payload, excluding the length.
  let crc = 0xffffffff;
  for (let i = 4; i < output.length - 4; i++) {
    crc ^= output[i];
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(output.length - 4, ~crc);
  return output;
}

export function encodePostcardPng({ data, width, height }: ImageData) {
  const header = new Uint8Array(13);
  const fields = new DataView(header.buffer);
  fields.setUint32(0, width);
  fields.setUint32(4, height);
  header.set([8, 6], 8); // 8-bit RGBA
  const stride = width * 4;
  const rows = new Uint8Array((stride + 1) * height);
  // Each scanline begins with a zero filter byte.
  for (let y = 0; y < height; y++) {
    rows.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  return new Blob(
    [
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header),
      chunk('IDAT', zlibSync(rows, { level: 1 })),
      chunk('IEND', new Uint8Array()),
    ],
    { type: 'image/png' },
  );
}
