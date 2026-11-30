import * as THREE from 'three';

type PreparedProgram = { getUniforms(): unknown; getAttributes(): unknown };
function nextFrame(signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const id = requestAnimationFrame(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    });
    const abort = () => {
      cancelAnimationFrame(id);
      reject(signal.reason);
    };
    signal.addEventListener('abort', abort, { once: true });
  });
}

export async function prepareF40Shaders(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  staged: THREE.Group,
  outgoingLamps: readonly { light: THREE.Light }[],
  signal: AbortSignal,
) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  try {
    await nextFrame(signal);
    signal.throwIfAborted();
    // Three initializes these program bindings on first use, after compile links the shaders.
    const programs = gl.info.programs as unknown as PreparedProgram[];
    const existing = new Set(programs);
    const previous = gl.getRenderTarget();
    const cubeFace = gl.getActiveCubeFace();
    const mipLevel = gl.getActiveMipmapLevel();
    const lampVisibility = outgoingLamps.map(({ light }) => light.visible);
    // Compile with the incoming lamp count and the same linear target as the Garage composer.
    scene.add(staged);
    try {
      outgoingLamps.forEach(({ light }) => (light.visible = false));
      gl.setRenderTarget(target);
      gl.compile(scene, camera);
    } finally {
      scene.remove(staged);
      outgoingLamps.forEach(({ light }, index) => (light.visible = lampVisibility[index]));
      gl.setRenderTarget(previous, cubeFace, mipLevel);
    }

    const queuedPrograms = programs.filter((program) => !existing.has(program));
    const textures = new Set<THREE.Texture>();
    staged.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material])
        for (const value of Object.values(material))
          if (value instanceof THREE.Texture && !value.isRenderTargetTexture) textures.add(value);
    });

    // Let cheap work share a frame while spreading blocking first-use calls over several frames.
    const jobs = [
      ...queuedPrograms.map((program) => () => {
        if (programs.includes(program)) {
          program.getUniforms();
          program.getAttributes();
        }
      }),
      ...Array.from(textures, (texture) => () => gl.initTexture(texture)),
    ];
    let spent = 0;
    await nextFrame(signal);
    for (const job of jobs) {
      signal.throwIfAborted();
      const start = performance.now();
      job();
      spent += performance.now() - start;
      if (spent >= 8) {
        await nextFrame(signal);
        spent = 0;
      }
    }
  } finally {
    target.dispose();
  }
}
