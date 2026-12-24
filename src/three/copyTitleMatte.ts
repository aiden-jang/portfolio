import { Vector4, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';

// Before the full scene is drawn, its antialiased back buffer can supply the
// title cutout directly. Avoid waiting on the lit frame with a CPU readPixels.
export function createTitleCopy(gl: WebGLRenderer) {
  const attributes = gl.getContext().getContextAttributes();
  if (!attributes?.alpha || !attributes.antialias) return;
  const viewport = new Vector4();
  const scissor = new Vector4();

  return (scene: Scene, camera: PerspectiveCamera, context: CanvasRenderingContext2D) => {
    const { width, height } = context.canvas;
    const buffer = gl.domElement;
    if (gl.getRenderTarget() || width > buffer.width || height > buffer.height) return false;

    const ratio = gl.getPixelRatio();
    const alpha = gl.getClearAlpha();
    const clipped = gl.getScissorTest();
    gl.getViewport(viewport);
    gl.getScissor(scissor);
    try {
      gl.setClearAlpha(0);
      gl.setScissorTest(true);
      gl.setScissor(0, 0, width / ratio, height / ratio);
      gl.setViewport(0, 0, width / ratio, height / ratio);
      gl.render(scene, camera);
      context.globalCompositeOperation = 'copy';
      context.drawImage(buffer, 0, buffer.height - height, width, height, 0, 0, width, height);
      return true;
    } finally {
      context.globalCompositeOperation = 'source-over';
      gl.setViewport(viewport);
      gl.setScissor(scissor);
      gl.setScissorTest(clipped);
      gl.setClearAlpha(alpha);
    }
  };
}
