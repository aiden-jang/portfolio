import { checkpoint, stagedMotion, progressiveLoading, frameContinuity } from './pacing.js';
import { timeline } from './edit.js';

// Wait for the last hidden render without a pixel readback or gl.finish().
// A frame boundary also lets the browser present the poster and
// handle input between groups of shader and texture uploads.
function drain(gl, signal) {
  const fence = gl?.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (fence) gl.flush();
  const deadline = performance.now() + 2500;
  return new Promise((resolve) => {
    let pending;
    function done() {
      signal?.removeEventListener('abort', done);
      cancelAnimationFrame(pending);
      if (fence) gl.deleteSync(fence);
      resolve();
    }
    function poll() {
      if (
        fence &&
        performance.now() < deadline &&
        gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED
      ) {
        pending = requestAnimationFrame(poll);
      } else done();
    }
    pending = requestAnimationFrame(poll);
    signal?.addEventListener('abort', done, { once: true });
  });
}

// The caller owns the hidden canvas until this resolves. Use the actual
// renderer throughout, so its programs, vertex buffers and textures survive.
export async function warm(engine, { phone, w, h, canvas, signal }, progress, onOpening) {
  if (signal?.aborted) return false;
  const gl = canvas?.getContext('webgl2');
  const scale = Math.min(1, 160 / Math.max(w, h));
  const box = {
    x: 0,
    y: 0,
    w: Math.max(1, Math.round(w * scale)),
    h: Math.max(1, Math.round(h * scale)),
    phone,
    current: false,
    moving: true,
  };
  const shots = timeline().sequence;
  // The roof, overhead and front three-quarter shots share the same programs.
  // Cover direct lighting and mirror, headlamps, depth pass and macro optics.
  const at = (name) => shots.find((shot) => shot.name === name);
  const samples = [
    [at('rooftop'), 0],
    [at('lights'), 0.182],
  ];
  // Drawing the real lens once also uploads its unique geometry and material maps.
  if (stagedMotion) samples.push([at('taillight'), 0]);
  if (frameContinuity) samples.push([null, 0]);
  if (progressiveLoading) samples.push([at('rooftop'), 0]);
  const frames = [box];
  try {
    engine.resize(box.w, box.h);
    for (const [index, [shot, t]] of samples.entries()) {
      if (stagedMotion) await checkpoint();
      if (signal?.aborted) return false;
      const opening = progressiveLoading && index === samples.length - 1;
      if (opening) {
        // Let the GPU allocate and fill the real rooftop surface before the film clock starts.
        box.w = w;
        box.h = h;
        engine.resize(w, h);
      }
      if (shot) {
        box.angle = shot.name;
        const pose = t ? { t, x: phone ? 0.495 : 0.62, y: 0.52, automatic: true } : null;
        engine.draw(shot.id, opening ? 0 : 0.5, frames, 0, pose);
      } else {
        // Upload the waterfront textures even if the visitor never stops between sections.
        engine.finale(box, { car: 0, model: null, travel: 0, match: 0 }, true);
      }
      if (index === samples.length - 1) {
        if (opening) onOpening?.();
        if (stagedMotion) engine.reserveFocus(phone, w, h);
        await drain(gl, signal);
      }
      if (signal?.aborted) return false;
      progress?.((index + 1) / samples.length);
    }
    return true;
  } finally {
    if (!progressiveLoading || canvas?.width !== w || canvas.height !== h) engine.resize(w, h);
  }
}
