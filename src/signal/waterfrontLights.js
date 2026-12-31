import * as T from 'three';
import { finish, tire, windowGlass } from './waterfrontMaterials.js';

// All mounts use the same 4.5 m reference frame as the camera track.
// The order follows the featured picker, independent of shared Garage URL IDs.
// Tire vectors encode half track, axle position along Z and half tread width.
const mount = [
  {
    front: [0.794, 0.632, 1.775],
    nose: 2.18,
    color: 0xffd19a,
    power: 0.94,
    frontTire: [0.797, 1.137, 0.137],
    rearTire: [0.8, -1.32, 0.167],
    bounce: [0.034, 0.0016, 0.0011],
  },
  {
    front: [0.79, 0.65, 1.717],
    nose: 2.22,
    color: 0xc0e2ff,
    power: 1.09,
    frontTire: [0.79, 1.223, 0.135],
    rearTire: [0.77, -1.19, 0.16],
    bounce: [0.014, 0.007, 0.0027],
  },
  {
    front: [0.717, 0.604, 2.141],
    nose: 2.25,
    color: 0xffcf8b,
    power: 0.87,
    frontTire: [0.69, 1.48, 0.106],
    rearTire: [0.69, -0.935, 0.106],
    bounce: [0.008, 0.011, 0.019],
  },
];

// Follow the actual rear lens, then the GT3 RS light strip or the SL bumper.
const accents = [
  [[0.55142, 0.6511, -2.18086]],
  [
    [-0.627, 0.748, -1.942],
    [0, 0.748, -2.06],
    [0.715, 0.745, -1.78],
  ],
  [
    [0.51, 0.416, -2.03],
    [0.596, 0.356, -1.99],
    [0.382, 0.356, -2.121],
  ],
];
const lens = new T.Vector3();
export function rearLights(camera, car) {
  return accents[car].map((point) => {
    lens.fromArray(point).project(camera);
    return { x: (1 + lens.x) / 2, y: (1 - lens.y) / 2 };
  });
}

let gradient;
function glow(parent, point, color, w, h, opacity) {
  if (!gradient) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [pos, alpha] of [
      [0, 1],
      [0.075, 0.8],
      [0.18, 0.37],
      [0.37, 0.16],
      [0.63, 0.045],
      [1, 0],
    ])
      g.addColorStop(pos, 'rgba(255,255,255,' + alpha + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    gradient = new T.CanvasTexture(canvas);
  }
  const material = new T.SpriteMaterial({
    color,
    map: gradient,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    toneMapped: false,
    opacity,
  });
  const sprite = new T.Sprite(material);
  sprite.position.fromArray(point);
  sprite.scale.set(w, h, 1);
  sprite.renderOrder = 10;
  parent.add(sprite);
}

export function fitLights(parent, slot) {
  const aim = mount[slot];
  const [x, y, z] = aim.front;
  for (const s of [-1, 1]) {
    const pos = [s * x, y, z];
    glow(parent, pos, aim.color, 0.52, 0.35, 0.35);
    glow(parent, pos, aim.color, 0.145, 0.125, 0.85);
    if (slot === 1) {
      glow(parent, [s * 0.627, 0.748, -1.942], 0xff2912, 0.37, 0.25, 0.48);
      glow(parent, [s * 0.715, 0.745, -1.78], 0xff2614, 0.215, 0.155, 0.78);
      glow(parent, [s * 0.805, 0.671, 1.696], 0xd3edff, 0.26, 0.17, 0.75);
    }
    if (slot === 2) {
      glow(parent, [s * 0.451, 0.416, -2.069], 0xff210f, 0.39, 0.275, 0.92);
      glow(parent, [s * 0.548, 0.417, -1.998], 0xff371b, 0.21, 0.135, 0.66);
      glow(parent, [s * 0.641, 0.6, 2.151], 0xffda97, 0.41, 0.32, 0.57);
    }
  }
}
export function aimLights(uniforms, slot) {
  const config = mount[slot];
  uniforms.frontTire.value.fromArray(config.frontTire);
  uniforms.rearTire.value.fromArray(config.rearTire);
  uniforms.bodyBounce.value.fromArray(config.bounce);
  uniforms.lampTint.value.set(config.color).multiplyScalar(config.power);
  uniforms.lampMount.value.set(config.front[0], config.nose, slot === 2 ? 0.73 : 1);
}

function lampMaterial(el, color, intensity, opacity) {
  const m = (el.material = el.material.clone());
  m.emissive.set(color);
  m.emissiveMap = null;
  m.emissiveIntensity = intensity;
  m.opacity = opacity;
}

const porscheGlass = new Set([
  'Object_624',
  'Object_627',
  'Object_697',
  'Object_700',
  'Object_719',
  'Object_722',
]);

function porsche(mesh, river) {
  const mat = mesh.material;
  if (mat.name === 'Wheel_Paint_Red_35') {
    // Remove the livery from the base color while preserving surface detail in the champagne paint.
    mat.map = null;
    mat.color.set(0xd1b78d);
    mat.roughness = 0.223;
    mat.metalness = 0.41;
    mat.envMapIntensity = 1.32;
  }
  if (porscheGlass.has(mesh.name)) {
    mesh.material = mat.clone();
    windowGlass(mesh.material, 0.66, river);
  }
  if (mat.name === 'Wheel_Paint_Red_42') tire(mat);
  if (mat.name === 'Wheel_Paint_Red_59') {
    mat.emissive.set(0xff200c);
    mat.emissiveIntensity = 2.5;
  }
  if (mesh.name === 'Object_988') lampMaterial(mesh, 0xb8dcff, 1.15, 0.58);
  if (mesh.name === 'Object_979') lampMaterial(mesh, 0xd6ebff, 1.6, 0.65);
}

function mercedes(mesh, river) {
  const mat = mesh.material;
  if (mat.name === 'main_color') {
    mat.color.set(0x9db2c0);
    mat.metalness = 0.61;
    mat.roughness = 0.31;
    mat.envMapIntensity = 0.81;
    finish(mat, 'SILVER', river);
  }
  if (mat.name === 'Material.004') windowGlass(mat, 0.72, river);
  if (mat.name === 'chrome' || mat.name === 'mid-chrome') {
    mat.roughness = mat.name === 'chrome' ? 0.147 : 0.23;
    mat.metalness = 0.9;
    finish(mat, 'CHROME', river);
  }
  if (mat.name === 'tire') tire(mat);
  if (mat.name === 'Material') lampMaterial(mesh, 0xffd198, 1.8, 0.8);
  if (mat.name === 'Material.006') {
    mat.emissiveMap = mat.map;
    mat.emissive.set(0xff2816);
    mat.emissiveIntensity = 3.6;
  }
  if (mat.name === 'Material.003') lampMaterial(mesh, 0xff8429, 0.21, 0.65);
}

export function prepareCar(model, slot, river) {
  const rig = new T.Group();
  rig.add(model);
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (slot === 1) porsche(mesh, river);
    if (slot === 2) mercedes(mesh, river);
  });
  fitLights(rig, slot);
  return rig;
}
