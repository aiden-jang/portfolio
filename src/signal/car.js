import * as T from 'three';
import { fitLenses } from './optics.js';
import { widePaint } from './finish.js';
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
  const paint = refined ? rosso(city) : widePaint(city);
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
        shader.uniforms.glassAngle = paint.uniforms.profile || { value: 0 };
        shader.uniforms.cityReflection = paint.uniforms.city || { value: city };
        shader.vertexShader =
          'varying vec3 pane;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n pane=(modelMatrix*vec4(position,1.)).xyz;',
          );
        shader.fragmentShader =
          'varying vec3 pane;\nuniform float glassAngle;\nuniform sampler2D cityReflection;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          vec3 bounced=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec2 uvGlass=vec2(.5+.44*sin(atan(bounced.x,bounced.z)*(glassAngle==6.?1.:1.5)+.25*pane.z),
                            clamp(.583+.28*(bounced.y-.51)+.34*(pane.y-.894),.5,.95));
          vec3 reflectedCity=texture2D(cityReflection,uvGlass).rgb;
          float skyWeight=smoothstep(.66,.84,pane.y)*(.48+.52*smoothstep(.37,.9,pane.y));
          outgoingLight+=skyWeight*(vec3(.008,.020,.047)+reflectedCity*vec3(.104,.194,.34));
          if(glassAngle==6.||glassAngle==7.){
            // Continuous reflection across the two halves of the windscreen.
            float glassFront=smoothstep(-.16,.24,pane.z)*smoothstep(.68,.78,pane.y);
            vec2 coords=vec2(.58+.31*pane.x+.115*bounced.x,clamp(.534+.31*(pane.y-.776)+.072*bounced.y,.509,.96));
            vec3 view=texture2D(cityReflection,coords,.9).rgb;
            float horizon=exp(-abs(pane.y-.872-.065*pane.x+.064*bounced.y)*14.);
            vec3 tinted=vec3(.005,.015,.035)+vec3(.033,.067,.16)*smoothstep(.72,1.32,pane.y);
            tinted+=view*vec3(.108,.166,.265)*(.32+horizon);
            tinted+=vec3(.17,.111,.084)*horizon*.36;
            float coverage=glassAngle==6.?.93:.68;
            outgoingLight=mix(outgoingLight,tinted,coverage*glassFront);
          }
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
  if (refined) polish(model, paint.uniforms);
  car.add(model);
  const lenses = fitLenses(car, true);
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
    car.add(red);
  }
  car.add(lamps);
  // A single light layout lets the bonnet and rear cameras share programs.
  const bulbs = car.children.filter((child) => child.isPointLight);
  function tail(on) {
    lamps.visible = on;
    for (const red of bulbs) red.intensity = on ? 0.019 : 0;
  }
  return { car, halo, lamps, lenses, paint, tail };
}
