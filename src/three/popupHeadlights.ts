import {
  AnimationMixer,
  Box3,
  LoopOnce,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  Vector3,
  type AnimationClip,
  type Object3D,
} from 'three';
import { sealedBeams } from './studio/miataDetails';
import { standaloneGarage } from '../garagePage/standalone';
import type { CarSpec } from '../types';
import { createF40Headlights } from './f40Headlights';
import { createCountachRig } from './countach';

const BULB_COLOR = 0xfff2d8;

function illuminateLenses(model: Object3D, settings: NonNullable<CarSpec['popupHeadlights']>) {
  const miata = standaloneGarage && settings.bulbMaterial === 'Material.009';
  const emitter = miata ? settings.lensMaterial : settings.bulbMaterial;
  const bulbs: { mesh: Mesh; original: Mesh['material']; glowing: MeshStandardMaterial[] }[] = [];
  const lights: PointLight[] = [];
  model.updateMatrixWorld(true);
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    if (materials.some((material) => material.name === emitter)) {
      const glowing: MeshStandardMaterial[] = [];
      const adapted = materials.map((material) => {
        if (material.name !== emitter || !(material instanceof MeshStandardMaterial))
          return material;
        const bulb = material.clone();
        bulb.emissive.setHex(BULB_COLOR);
        if (miata) sealedBeams(bulb);
        glowing.push(bulb);
        return bulb;
      });
      bulbs.push({ mesh: object, original: object.material, glowing });
      object.material = Array.isArray(object.material) ? adapted : adapted[0];
    }
    if (!materials.some((material) => material.name === settings.lensMaterial)) return;
    const positions = object.geometry.getAttribute('position');
    const normals = object.geometry.getAttribute('normal');
    if (!positions || !normals) return;
    object.geometry.computeBoundingBox();
    const middle = object.geometry.boundingBox!.getCenter(new Vector3()).x;
    const offset =
      0.08 / Math.max(object.getWorldScale(new Vector3()).length() / Math.sqrt(3), 0.001);
    for (const left of [true, false]) {
      const bounds = new Box3();
      const direction = new Vector3();
      for (let i = 0; i < positions.count; i++) {
        if (positions.getX(i) < middle !== left) continue;
        bounds.expandByPoint(new Vector3().fromBufferAttribute(positions, i));
        direction.add(new Vector3().fromBufferAttribute(normals, i));
      }
      if (bounds.isEmpty()) continue;
      const light = new PointLight(BULB_COLOR, 0, 7, 2);
      bounds.getCenter(light.position).addScaledVector(direction.normalize(), offset);
      object.add(light);
      lights.push(light);
    }
  });
  return {
    setBrightness(amount: number) {
      for (const { glowing } of bulbs)
        for (const material of glowing) material.emissiveIntensity = amount * (miata ? 1.58 : 4);
      for (const light of lights) light.intensity = amount * (miata ? 0.18 : 2.2);
    },
    dispose() {
      for (const light of lights) light.removeFromParent();
      for (const { mesh, original, glowing } of bulbs) {
        mesh.material = original;
        for (const material of glowing) material.dispose();
      }
    },
  };
}

// Sample only the opening segment; the source clip also holds, then closes the lights.
export function createPopupHeadlights(
  model: Object3D,
  clips: AnimationClip[],
  settings: CarSpec['popupHeadlights'],
) {
  if (!settings) return null;
  const clip = clips.find(({ name }) => name === settings.clip);
  if (!clip) return null;
  const illumination = illuminateLenses(model, settings);
  const mixer = new AnimationMixer(model);
  const action = mixer.clipAction(clip);
  action.setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  let position = 1;
  let target = 1;
  let beam = 1;
  let afterHours = 0;
  let followPreset = false;
  const sample = () => {
    const eased = position * position * (3 - 2 * position);
    mixer.setTime(settings.closedTime + (settings.openTime - settings.closedTime) * eased);
    const power = followPreset ? afterHours * 1.65 : 1 + afterHours * 0.32;
    // Match the F40. At this point the Miata lenses are within 1.4° of upright.
    beam = MathUtils.smoothstep(eased, 0.88, 1);
    illumination.setBrightness(beam * power);
  };
  sample();
  return {
    get beam() {
      return beam;
    },
    setRaised(raised: boolean, immediate = false) {
      target = raised ? 1 : 0;
      if (immediate && position !== target) {
        position = target;
        sample();
      }
    },
    update(dt: number, lampLevel = 0, useLightingPreset = false) {
      if (position === target && afterHours === lampLevel && followPreset === useLightingPreset)
        return;
      afterHours = lampLevel;
      followPreset = useLightingPreset;
      const step = (standaloneGarage ? dt : Math.min(dt, 0.1)) / 0.7;
      position += Math.sign(target - position) * Math.min(Math.abs(target - position), step);
      sample();
    },
    dispose() {
      illumination.dispose();
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    },
  };
}

type HeadlightController = Omit<NonNullable<ReturnType<typeof createPopupHeadlights>>, 'beam'> & {
  setActive?: (active: boolean) => void;
  setDoors?: (open: boolean, immediate?: boolean) => void;
  readonly beam?: number;
  readonly doorLift?: number;
};

export function prepareModelHeadlights(
  model: Object3D,
  clips: AnimationClip[],
  spec: CarSpec,
  fitF40Lens?: (bulb: MeshStandardMaterial) => void,
): HeadlightController | null {
  if (spec.file === 'ferrari-f120-f40.glb') return createF40Headlights(model, fitF40Lens);
  if (standaloneGarage && spec.file === 'lamborghini-countach-5000qv.glb')
    return createCountachRig(model);
  return createPopupHeadlights(model, clips, spec.popupHeadlights);
}
