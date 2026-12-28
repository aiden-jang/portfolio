import * as T from 'three';
import './harbor.css';
import lights from './shaders/harbor.glsl?raw';
import glints from './shaders/glints.glsl?raw';
import { fixedSurfaces } from './surface.js';
import { quay, quayUniforms } from './quay.js';
import { sharePrograms } from './scene.js';

function motionControl(toggle) {
  const button = document.createElement('button');
  button.className = 'filmControl';
  button.append(document.createElement('span'));
  button.onclick = toggle;
  function display(paused) {
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', paused ? 'Play waterfront' : 'Pause waterfront');
  }
  display(false);
  return { button, display };
}

function comparison(illuminated, redraw) {
  const group = document.createElement('div');
  group.className = 'waterComparison';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Waterfront version');
  for (const label of ['C', 'C+']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(label === 'C+'));
    button.onclick = () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      illuminated.value = label === 'C+';
      for (const option of group.children)
        option.setAttribute('aria-pressed', String(option === button));
      redraw();
    };
    group.append(button);
  }
  return group;
}
export async function atAnchor(renderer, scene, camera, site, variant) {
  const night = variant !== 'river';
  const city = variant === 'night-plus' ? quay(camera, site.set.matrixWorld) : null;
  const declarations = city ? quayUniforms : '';
  const final = document.querySelector('#finale');
  const { river, water } = site.background;
  const seconds = { value: 0 },
    time = { value: 6 };
  const band = { value: new T.Vector2() };
  const layer = new T.Scene();
  const defines = night ? { AFTER_MIDNIGHT: 1 } : {};
  if (city) defines.QUAY = 1;
  const ripples = new T.ShaderMaterial({
    defines,
    uniforms: { ...site.uniforms, ...city?.uniforms, time, seconds },
    vertexShader: river.material.vertexShader,
    fragmentShader: declarations + 'uniform float seconds;\n' + water(glints),
  });
  const flow = new T.Mesh(river.geometry, ripples);
  flow.applyMatrix4(river.matrixWorld);
  layer.add(flow);
  // Punch out only the visible river. The original depth test keeps the rail,
  // the selected car and the shore in front with their antialiased edges.
  const cutout = new T.ShaderMaterial({
    vertexShader: river.material.vertexShader,
    uniforms: site.uniforms,
    fragmentShader: 'void main(){gl_FragColor=vec4(0.);}',
  });
  const image = { value: null };
  const glass = new T.ShaderMaterial({
    uniforms: { image, seconds, band, ...city?.uniforms },
    defines,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    premultipliedAlpha: true,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: declarations + lights,
  });
  const foreground = new T.Mesh(new T.PlaneGeometry(2, 2), glass);
  foreground.frustumCulled = false;
  layer.add(foreground);
  if (city) layer.add(city.points);
  sharePrograms(layer);
  // Link the moving water, traffic and mask while Garage is visible. The mask
  // uses the main scene's lights, but must not replace the river until capture.
  await Promise.all([
    renderer.compileAsync(layer, camera),
    renderer.compileAsync(new T.Mesh(river.geometry, cutout), camera, scene),
  ]);
  let frame,
    due,
    last,
    width,
    height,
    paused = false;
  const control = motionControl(() => {
    paused = !paused;
    control.display(paused);
    if (paused) cancelAnimationFrame(frame);
    else resume();
  });

  const picker =
    import.meta.env.MODE !== 'production' &&
    city &&
    new URLSearchParams(location.search).get('compare') === '1'
      ? comparison(city.uniforms.illuminated, () => {
          if (paused) draw();
        })
      : null;
  const front = fixedSurfaces ? final.getContext('2d') : null;
  let bottom, top;
  function capture() {
    const original = river.material;
    river.material = cutout;
    try {
      renderer.clear();
      renderer.render(scene, camera);
      image.value = new T.FramebufferTexture(width, height);
      renderer.copyFramebufferToTexture(image.value);
    } finally {
      river.material = original;
    }
    // Project the photograph's waterline and height into the settled camera.
    const line = (y) =>
      (new T.Vector3(0, y, -215).applyMatrix4(site.set.matrixWorld).project(camera).y + 1) * 0.5;
    const base = line(1.24),
      span = line(1.24 + (10.47 * 236.55) / 21.55) - base;
    band.value.set(base, span);
    city?.fit(width, height, span);
    bottom = Math.max(0, Math.floor(height * (base - span * (night ? 0.21 : 0.14))));
    top = Math.min(height, Math.ceil(height * (base + span * (night ? 0.43 : 0.26))));
  }
  function draw() {
    if (!image.value) capture();
    city?.update(seconds.value);
    renderer.setScissor(0, bottom, width, top - bottom);
    renderer.setScissorTest(true);
    renderer.clear();
    renderer.render(layer, camera);
    renderer.setScissorTest(false);
    if (front) {
      // Safari presents an independent canvas. Leave the title and pavement untouched.
      const y = height - top,
        size = top - bottom;
      front.globalCompositeOperation = 'source-over';
      front.drawImage(
        renderer.domElement,
        0,
        renderer.domElement.height - top,
        width,
        size,
        0,
        y,
        width,
        size,
      );
    }
  }
  function tick(now) {
    // Limit idle work to 24 fps. Scroll always keeps its normal refresh rate.
    if (now >= due - 1) {
      seconds.value += Math.min(0.25, (now - last) / 1000);
      time.value = 6 + seconds.value * 1.58;
      due = Math.max(now + 8, due + 1000 / 24);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    last = performance.now();
    due = last + 1000 / 24;
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    control.button.remove();
    picker?.remove();
    image.value?.dispose();
    image.value = null;
  }
  function play(w, h) {
    width = w;
    height = h;
    document.querySelector('.end [data-go="home"]').before(control.button);
    if (picker) control.button.before(picker);
    if (!paused) resume();
  }
  return { play, stop, time };
}
