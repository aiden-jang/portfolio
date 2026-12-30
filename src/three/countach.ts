import {
  Color,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type Object3D,
} from 'three';
import { splitCountach } from './countachPanels';
import { sealedBeams } from './studio/miataDetails';
import { pearlWhite } from '../paint';

// A subdued pearl base under the model's existing clear coat. The original
// paint and shared swatches keep their normal specular response.
function finish(paint: MeshPhysicalMaterial) {
  const white = new Color(pearlWhite.hex);
  const { metalness, roughness } = paint;
  const specular = paint.specularColor.clone();
  let active = false;
  return (pearl = paint.color.equals(white)) => {
    if (active === pearl) return;
    active = pearl;
    paint.metalness = pearl ? 0.2 : metalness;
    paint.roughness = pearl ? 0.29 : roughness;
    if (pearl) paint.specularColor.setHex(0xffefd6);
    else paint.specularColor.copy(specular);
  };
}

const axes = [-1, 1].map((side) => new Vector3(-0.14 * side, 1, -0.12 * side).normalize());
function advance(value: number, target: number, step: number) {
  return value + Math.sign(target - value) * Math.min(step, Math.abs(target - value));
}

export function createCountachRig(model: Object3D) {
  const parts = splitCountach(model);
  if (!parts) return null;
  const { left, right, lamps } = parts;
  const applyFinish = parts.paint instanceof MeshPhysicalMaterial ? finish(parts.paint) : null;
  // A shallow fluted glass face follows each of the original four reflector bowls.
  const glass = new MeshStandardMaterial({
    color: 0x9c9c92,
    emissive: 0xfff2de,
    emissiveIntensity: 0,
  });
  sealedBeams(glass, true);
  const face = new SphereGeometry(1, 32, 14);
  for (const y of [-3.157, -2.422, 2.422, 3.157]) {
    const lens = new Mesh(face, glass);
    lens.name = 'Countach lens';
    lens.scale.set(0.298, 0.298, 0.036);
    lens.rotation.y = -2.526;
    lens.position.set(2.185 - 2.61, y, 2.282 - 2.79);
    lamps.add(lens);
  }
  let raise = 0,
    open = 0,
    lightPosition = 0,
    doorPosition = 0,
    beam = 0;
  function moveDoors(position: number) {
    doorPosition = position;
    const angle = -1.2 * MathUtils.smoothstep(position, 0, 1);
    left.setRotationFromAxisAngle(axes[0], angle);
    right.setRotationFromAxisAngle(axes[1], angle);
  }
  function moveLights(position: number) {
    lightPosition = position;
    const lift = MathUtils.smoothstep(position, 0, 1);
    lamps.rotation.y = 0.97 * lift;
    beam = raise * MathUtils.smoothstep(lift, 0.9, 1);
    if (!beam) glass.emissiveIntensity = 0;
  }
  return {
    get doorLift() {
      return MathUtils.smoothstep(doorPosition, 0, 1);
    },
    get beam() {
      return beam;
    },
    setRaised(raised: boolean, immediate = false) {
      raise = Number(raised);
      if (immediate && lightPosition !== raise) moveLights(raise);
    },
    setDoors(opened: boolean, immediate = false) {
      open = Number(opened);
      if (immediate && doorPosition !== open) moveDoors(open);
    },
    update(dt: number, lampLevel = 0, manageLamps = false) {
      applyFinish?.();
      if (doorPosition !== open) moveDoors(advance(doorPosition, open, dt / 1.12));
      if (lightPosition !== raise) moveLights(advance(lightPosition, raise, dt / 0.7));
      glass.emissiveIntensity = beam * 2.6 * (manageLamps ? lampLevel : 1);
    },
    dispose() {
      applyFinish?.(false);
      glass.dispose();
      parts.dispose();
    },
  };
}
