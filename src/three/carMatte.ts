import {
  Color,
  DoubleSide,
  MeshBasicMaterial,
  Scene,
  WebGLRenderTarget,
  type Camera,
  type Object3D,
  type WebGLRenderer,
} from 'three';

// Flip the bottom-up WebGL rows without filling gaps between body panels.
export function carCoverage(pixels: Uint8Array, width: number, height: number) {
  let left = width,
    right = 0,
    top = height,
    bottom = 0;
  const stride = width * 4;
  const row = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const start = y * stride;
    const opposite = (height - y - 1) * stride;
    if (start < opposite) {
      row.set(pixels.subarray(start, start + stride));
      pixels.copyWithin(start, opposite, opposite + stride);
      pixels.set(row, opposite);
    }
    for (let x = 0; x < width; x++) {
      if (!pixels[start + x * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = y + 1;
    }
  }
  if (right) return { left, right, top, bottom };
}

async function silhouette(
  gl: WebGLRenderer,
  camera: Camera,
  model: Object3D,
  width: number,
  height: number,
) {
  const target = new WebGLRenderTarget(width, height, { samples: 4, depthBuffer: false });
  const scene = new Scene();
  const material = new MeshBasicMaterial({ side: DoubleSide, depthTest: false });
  scene.overrideMaterial = material;
  // Borrow the parked transforms without reparenting or cloning the car.
  scene.matrixWorldAutoUpdate = false;
  scene.children.push(model);
  const previous = gl.getRenderTarget();
  const alpha = gl.getClearAlpha();
  const color = gl.getClearColor(new Color());
  const pixels = new Uint8Array(width * height * 4);
  try {
    try {
      gl.setRenderTarget(target);
      gl.setClearColor(0, 0);
      gl.clear();
      gl.render(scene, camera);
    } finally {
      gl.setRenderTarget(previous);
      gl.setClearColor(color, alpha);
    }
    await gl.readRenderTargetPixelsAsync(target, 0, 0, width, height, pixels);
    return pixels;
  } finally {
    target.dispose();
    material.dispose();
  }
}

export async function carMatte(gl: WebGLRenderer, camera: Camera, model: Object3D) {
  const { width: w, height: h } = gl.domElement;
  if (!w || !h || gl.getContext().isContextLost()) return;
  const scale = Math.min(1, 2048 / Math.max(w, h), Math.sqrt(2100000 / (w * h)));
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  const pixels = await silhouette(gl, camera, model, width, height);
  const bounds = carCoverage(pixels, width, height);
  if (!bounds) return;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer), width, height), 0, 0);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
  if (!blob) return;

  // Keep the floor soft and local to the wheels, even on tall screens.
  const { left, right, bottom, top } = bounds;
  const radiusX = (65 * (right - left)) / width;
  const radiusY = (72 * (bottom - top)) / height;
  const x = (50 * (left + right)) / width;
  const y = (100 * bottom) / height;
  const floor = `radial-gradient(ellipse ${radiusX}% ${radiusY}% at ${x}% ${y}%, #000 13%, #000b 53%, transparent)`;
  return { blob, floor };
}
