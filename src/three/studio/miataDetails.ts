import {
  Color,
  Float32BufferAttribute,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector2,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MIATA_BODY_PAINT } from '../../cars';
import { miataTrim } from './miataTrim';

// Work in the wheel's own coordinates. Both axles share the same section,
// with the opposite side mirrored across the local xy plane.
function hardware() {
  const parts: LatheGeometry[] = [];
  const turn = (profile: number[][], color: number, segments = 56, x = 0, y = 0) => {
    const section = new LatheGeometry(
      profile.map(([r, z]) => new Vector2(r, z)),
      segments,
    );
    section.rotateX(Math.PI / 2).translate(x, y, 0);
    const rgb = new Color(color);
    const colors = new Float32Array(section.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    section.setAttribute('color', new Float32BufferAttribute(colors, 3));
    parts.push(section);
  };
  // Rim bead, rolled inside edge and recessed brake rotor.
  turn(
    [
      [1.996, 0.63],
      [1.995, 0.675],
      [1.969, 0.706],
      [1.92, 0.697],
      [1.895, 0.658],
    ],
    0xb6bdc5,
  );
  turn(
    [
      [1.84, 0.675],
      [1.81, 0.696],
      [1.775, 0.685],
      [1.747, 0.613],
    ],
    0xa2a8b0,
  );
  turn(
    [
      [1.405, -0.26],
      [1.399, -0.18],
      [1.353, -0.146],
      [0.89, -0.146],
    ],
    0x696c70,
  );
  turn(
    [
      [0.915, -0.16],
      [0.91, 0.064],
      [0.845, 0.085],
      [0.65, 0.073],
    ],
    0x343841,
  );
  // The source wheel has a blank centre. A shadowed boss separates each lug from the spokes.
  turn(
    [
      [0.353, 0.074],
      [0.353, 0.19],
      [0.317, 0.216],
      [0.278, 0.211],
      [0.268, 0.18],
      [0, 0.18],
    ],
    0x989ea5,
    32,
  );
  turn(
    [
      [0.264, 0.178],
      [0.246, 0.209],
      [0, 0.213],
    ],
    0x212328,
    32,
  );
  for (let i = 0; i < 4; i++) {
    const angle = ((i + 0.25) * Math.PI) / 2;
    const x = 0.484 * Math.cos(angle),
      y = 0.484 * Math.sin(angle);
    turn(
      [
        [0.132, 0.09],
        [0.132, 0.175],
        [0.111, 0.194],
        [0.072, 0.184],
      ],
      0x23252a,
      14,
      x,
      y,
    );
    turn(
      [
        [0.079, 0.143],
        [0.09, 0.214],
        [0.072, 0.234],
        [0, 0.234],
      ],
      0xabb0b7,
      6,
      x,
      y,
    );
  }
  const shape = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return new Mesh(
    shape,
    new MeshStandardMaterial({ vertexColors: true, metalness: 0.84, roughness: 0.245 }),
  );
}

function finish(surface: MeshStandardMaterial) {
  switch (surface.name) {
    case MIATA_BODY_PAINT:
      if (surface instanceof MeshPhysicalMaterial) {
        surface.roughness = 0.164;
        surface.clearcoat = 0.64;
        surface.clearcoatRoughness = 0.097;
        surface.metalness = 0.048;
        surface.specularIntensity = 0.38;
      }
      break;
    case 'Material.015':
      surface.color.setHex(0x818993);
      surface.metalness = 0.84;
      surface.roughness = 0.305;
      break;
    case 'Material.014':
      surface.color.setHex(0x191a1d);
      surface.metalness = 0;
      surface.roughness = 0.68;
      break;
    case 'Material.001':
      surface.color.setHex(0x252425);
      surface.roughness = 0.59;
      surface.metalness = 0.03;
      break;
    case 'Material.004':
    case 'Material.010':
      surface.color.setHex(0x192a39);
      surface.roughness = 0.12;
      surface.metalness = 0.13;
      surface.opacity = surface.name === 'Material.004' ? 0.23 : 0.44;
      surface.transparent = true;
      surface.depthWrite = false;
      break;
  }
}

export function refineMiata(model: Object3D) {
  const wheels: Mesh[] = [];
  let lenses: Mesh | undefined;
  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh) || !(mesh.material instanceof MeshStandardMaterial)) return;
    finish(mesh.material);
    if (mesh.material.name === 'Material.012') lenses = mesh;
    if (mesh.material.name === 'Material.015') wheels.push(mesh);
  });
  if (lenses) lenses.add(miataTrim(lenses.geometry));
  if (!wheels.length) return;
  const trim = hardware();
  for (const wheel of wheels) {
    wheel.geometry.computeBoundingBox();
    const detail = trim.clone();
    if (wheel.geometry.boundingBox!.max.z < 0.6) detail.rotateY(Math.PI);
    wheel.add(detail);
  }
}

// The Miata has one mesh for both lenses. The Countach uses individual discs.
export function sealedBeams(glass: MeshStandardMaterial, separateLens = false) {
  glass.userData.sealedBeam = true;
  glass.opacity = 1;
  glass.transparent = false;
  glass.depthWrite = true;
  glass.roughness = 0.185;
  glass.metalness = 0.18;
  glass.customProgramCacheKey = () => (separateLens ? 'individual-lens' : 'paired-lenses');
  glass.onBeforeCompile = (shader) => {
    const uv = 'varying vec2 beamPosition;\n';
    shader.vertexShader =
      uv +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
      ${
        separateLens
          ? 'beamPosition = position.yx;'
          : `
      vec2 axis = position.yz + vec2(.6022,.4383);
      beamPosition = vec2(abs(position.x)-.3347, dot(axis,vec2(.779,-.627))) / .0543;
      `
      }
  `,
      );
    shader.fragmentShader =
      uv +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
    #include <emissivemap_fragment>
    float radius = length(beamPosition);
    float spread = fwidth(beamPosition.x);
    float grooves = cos(beamPosition.x*47.) * (1.-smoothstep(.023,.11,spread));
    float rings = cos(radius*28.) * (1.-smoothstep(.039,.19,fwidth(radius)));
    float centre = exp(-4.3*radius*radius);
    float lens = .33+.11*grooves+.052*rings+centre*1.24;
    float rim = 1.-smoothstep(.77,1.,radius);
    totalEmissiveRadiance *= vec3(1.,.91,.79) * (.055+rim*lens);
  `,
      );
  };
}
