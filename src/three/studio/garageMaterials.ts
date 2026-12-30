import { Mesh, MeshStandardMaterial, Uint8BufferAttribute, type Object3D } from 'three';
import { F40_INDEX } from '../../cars';
import { studioTexture } from './textures';
import { eveningTint } from './garageLighting';
import profiles from './garageSurfaces.json';
import reflections from './garageReflections.glsl?raw';
import paint from './garagePaint.glsl?raw';
import windows from './garageGlass.glsl?raw';
import livery from './garageLivery.glsl?raw';
import { beam, reflector, tail } from './garageLenses';
import { rubber, alloy, chrome, carbon, wheel, tyre } from './garageTrim';

const trim = /* glsl */ `
  float t=smoothstep(1.6,1.84,garageWorld.z);
  outgoingLight/=1.+vec3(t*4.8)*max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
`;
const finishes = {
  trim,
  beam,
  reflector,
  tail,
  rubber,
  alloy,
  chrome,
  carbon,
  wheel,
  tyre,
  body: paint,
  glass: windows,
  race: livery,
};
type Finish = keyof typeof finishes;
const profilesByCar: Partial<Record<number, Partial<Record<Finish, string>>>> = profiles;

function surfaceCode(id: number, key: Finish) {
  if (id === 18 && key === 'glass') return '#define RS_CABIN\n#define CINEMA_WINDOWS\n' + windows;
  if (key === 'race' && id === 15) return '#define CINEMA_MATTE\n' + livery;
  if (id !== 0 && id !== 19) {
    if (key === 'body') return '#define CINEMA_ROAD\n' + paint;
    if (key === 'glass') return '#define CINEMA_WINDOWS\n' + windows;
  }
  return finishes[key];
}

// The pivots split geometry into fixed and moving parts. Attach the baked
// visibility first so each piece keeps its original vertex data.
export function bindOcclusion(model: Object3D, data?: Record<string, string>) {
  if (!data) return;
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const encoded = data[node.name];
    if (!encoded) return;
    const values = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    if (values.length === node.geometry.attributes.position.count)
      node.geometry.setAttribute('garageOcclusion', new Uint8BufferAttribute(values, 1, true));
  });
}

function coat(mat: MeshStandardMaterial, id: number, key: Finish, shaded: boolean) {
  const previous = mat.onBeforeCompile.bind(mat);
  const cache = mat.customProgramCacheKey();
  const reflective = key === 'glass' || key === 'body' || key === 'race';
  const varying =
    'varying vec3 garageWorld;\n' + (shaded ? 'varying float garageVisibility;\n' : '');
  const rs = id === 18 && key === 'race';
  const code = rs
    ? `if (heritage) { ${livery} } else {
        #define CINEMA_ROAD
        ${paint}
        // Keep the champagne shoulders warm while the sides pick up the blue hour sky.
        float low = 1.-smoothstep(.44,.89,p.y);
        float dusk = 1.-warm;
        float arc = falloff(ray.y-.11,.115,.09) * (.22+.78*upper);
        vec3 apron = vec3(.16,.095,.055) * arc;
        outgoingLight *= mix(vec3(1.),vec3(.82,.75,.84),dusk)*(1.-.18*low);
        outgoingLight += (apron+.25*brushed+.23*city)*ao;
      }`
    : surfaceCode(id, key);
  if (rs) mat.userData.heritage = { value: true };
  mat.customProgramCacheKey = () => cache + ':garage:' + id + ':' + key;
  mat.onBeforeCompile = (shader, renderer) => {
    // Preserve the existing light levels, paint maps and sealed-beam optics.
    previous(shader, renderer);
    if (rs) {
      // Keep the original map resident so switching finishes never recompiles the shader.
      shader.uniforms.heritage = mat.userData.heritage;
      shader.fragmentShader =
        'uniform bool heritage;\n' +
        shader.fragmentShader
          .replace('#include <map_fragment>', 'if (heritage) {\n#include <map_fragment>\n}')
          .replace(
            '#include <metalnessmap_fragment>',
            '#include <metalnessmap_fragment>\nif (!heritage) metalnessFactor = .41;',
          )
          .replace(
            '#include <roughnessmap_fragment>',
            '#include <roughnessmap_fragment>\nif (!heritage) roughnessFactor = .223;',
          );
    }
    shader.uniforms.eveningTint = eveningTint;
    if (reflective) shader.uniforms.garageWindows = { value: studioTexture('midtown.jpg').texture };
    shader.vertexShader =
      (shaded ? 'attribute float garageOcclusion;\n' : '') +
      varying +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        garageWorld=(modelMatrix*vec4(transformed,1.)).xyz;
        ${shaded ? 'garageVisibility=garageOcclusion;' : ''}`,
      );
    shader.fragmentShader =
      varying +
      (reflective ? reflections : 'uniform float eveningTint;\n') +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{
        ${code}
      }
      #include <opaque_fragment>`,
      );
  };
}

export function fitF40Lens(bulb: MeshStandardMaterial) {
  coat(bulb, F40_INDEX, 'reflector', false);
}

export function applyGarageMaterials(model: Object3D, id: number) {
  const profile = profilesByCar[id];
  if (!profile) return;
  const surfaces = new Map<string, Finish>();
  for (const key of Object.keys(profile) as Finish[]) {
    for (const name of profile[key]!.split(' ')) surfaces.set(name, key);
  }
  const seen = new Set<MeshStandardMaterial>();
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
      if (!(mat instanceof MeshStandardMaterial)) continue;
      const key = mat.userData.sealedBeam ? 'beam' : surfaces.get(mat.name);
      if (!key) continue;
      const shaded = ['body', 'tyre', 'wheel', 'race', 'alloy', 'rubber', 'carbon'].includes(key);
      if (shaded && !node.geometry.hasAttribute('garageOcclusion')) {
        const visible = new Uint8Array(node.geometry.attributes.position.count).fill(255);
        node.geometry.setAttribute('garageOcclusion', new Uint8BufferAttribute(visible, 1, true));
      }
      if (seen.has(mat)) continue;
      seen.add(mat);
      coat(mat, id, key, shaded);
    }
  });
}
