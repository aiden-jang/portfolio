import * as T from 'three';
import { fitLenses } from './optics.js';

import { rosso, polish } from './rosso.js';

function bloomMaterial(refined) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [distance, rgba] of [
    [0, refined ? '#ffdc9ef9' : '#ffb781f6'],
    [0.12, refined ? '#ffad74f7' : '#ff8353f2'],
    [0.25, refined ? '#ff451595' : '#ff270e8e'],
    [0.44, '#ff210431'],
    [0.71, '#fc13000f'],
    [1, '#ff000000'],
  ])
    gradient.addColorStop(distance, rgba);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.SpriteMaterial({
    map,
    opacity: 0.83,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
}

export function makeCar(model, city, refined) {
  const car = new T.Group();
  const paint = rosso(city);
  model.traverse((part) => {
    if (!part.isMesh) return;
    const name = part.material.name;
    if (name === 'Metallic') {
      part.material = paint;
      return;
    }
    if (name === 'material_7') {
      part.visible = false;
      return;
    }
    const material = (part.material = part.material.clone());
    if (material.transmission) material.transmission = 0;
    if (material.emissive) material.emissiveIntensity *= 0.09;
    if (name === 'Translucent') {
      material.color.set('#061329');
      material.opacity = 0.68;
      material.roughness = 0.155;
      material.depthWrite = false;
      material.envMapIntensity = 0.82;
      material.metalness = 0.08;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.cityReflection = { value: city };
        shader.vertexShader =
          'varying vec3 pane;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n pane=(modelMatrix*vec4(position,1.)).xyz;',
          );
        shader.fragmentShader =
          'varying vec3 pane;\nuniform sampler2D cityReflection;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          vec3 bounced=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec2 uvGlass=vec2(.5+.44*sin(atan(bounced.x,bounced.z)*1.5+.25*pane.z),
                            clamp(.583+.28*(bounced.y-.51)+.34*(pane.y-.894),.5,.95));
          vec3 reflectedCity=texture2D(cityReflection,uvGlass).rgb;
          float skyWeight=smoothstep(.66,.84,pane.y)*(.48+.52*smoothstep(.37,.9,pane.y));
          outgoingLight+=skyWeight*(vec3(.008,.020,.047)+reflectedCity*vec3(.104,.194,.34));
          #include <opaque_fragment>`,
          );
      };
    }
    if (name === 'material_9') {
      material.color.multiplyScalar(0.27);
      material.roughness = 0.84;
      material.metalness = 0.04;
    }
    if (name === 'material') {
      material.color.multiplyScalar(0.84);
      material.metalness = 0.77;
      material.roughness = 0.43;
      material.envMapIntensity = 0.53;
    }
  });
  if (refined) polish(model);
  car.add(model);
  fitLenses(car, true);
  const halo = bloomMaterial(refined);
  const lamps = new T.Group();
  for (const side of [-1, 1]) {
    for (const [x, y, z] of [
      [0.551, 0.651, -2.195],
      [0.728, 0.655, -2.178],
    ]) {
      const glow = new T.Sprite(halo);
      glow.scale.setScalar(0.45);
      glow.position.set(side * x, y, z);
      glow.renderOrder = 6;
      lamps.add(glow);
    }
    const red = new T.PointLight(0xff220a, 0.019, 0.53, 2);
    red.position.set(side * 0.653, 0.638, -2.29);
    lamps.add(red);
  }
  car.add(lamps);
  return { car, halo, lamps, paint };
}
