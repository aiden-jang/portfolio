import * as THREE from 'three';

type PreparedProgram = { isReady(): boolean; getUniforms(): unknown; getAttributes(): unknown };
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

export async function prepareCarShaders(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  staged: THREE.Group,
  outgoingLamps: readonly { light: THREE.Light }[],
  signal: AbortSignal,
  waitForLink = false,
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
    if (!waitForLink) scene.add(staged);
    try {
      outgoingLamps.forEach(({ light }) => (light.visible = false));
      gl.setRenderTarget(target);
      if (waitForLink) gl.compile(staged, camera, scene);
      else gl.compile(scene, camera);
    } finally {
      if (!waitForLink) scene.remove(staged);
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
    const bindings = queuedPrograms.map((program) => () => {
      if (programs.includes(program)) {
        program.getUniforms();
        program.getAttributes();
      }
    });
    const uploads = Array.from(textures, (texture) => () => gl.initTexture(texture));
    const jobs = waitForLink ? uploads : [...bindings, ...uploads];
    await runJobs(jobs, signal);
    if (waitForLink) {
      while (
        !gl.getContext().isContextLost() &&
        queuedPrograms.some((p) => programs.includes(p) && !p.isReady())
      )
        await nextFrame(signal);
      await runJobs(bindings, signal);
    }
  } finally {
    target.dispose();
  }
}

async function runJobs(jobs: (() => void)[], signal: AbortSignal) {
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
}
