import * as THREE from 'three';
import { standaloneGarage } from '../garagePage/standalone';
import { getStudioProjection, photoProjectionGlsl } from './studio/projection';
import { studioTexture } from './studio/textures';
import floorGlsl from './studio/floor.glsl?raw';

const varying = 'varying vec4 vUv; varying vec3 vFloorPosition;';

const roomUniforms = `
  ${standaloneGarage ? '#define GARAGE_CINEMA' : ''}
  uniform sampler2D studioConcrete;
  uniform float district;
  uniform vec3 garageTube;
  uniform float studioCarReady;
  uniform float studioCarMirrorWeight;
  uniform float studioDusk;
  uniform float garageStudioDim;
  uniform float afterHoursGrounding;
  uniform vec3 afterHoursHeadSpill;
  uniform vec2 afterHoursTailSpill;
  uniform vec2 afterHoursLampOrigin;
  uniform float garageStudioLow;
  uniform float garageStudioPass;
  uniform float garageStudioLamps;
  uniform float extendedLamp;
  uniform vec4 studioChassis;
  uniform vec2 studioWheelTouch[4];
  uniform vec3 studioPaint;
  uniform float studioSecondReady;
  uniform vec4 studioSecondChassis;
  uniform vec2 studioSecondTouch[4];
  // The highlight lies at the intersection of the reflected lamp ray and floor.
  float lampStreak(vec2 point,vec2 eye,vec2 source,float height,float width,float reach) {
    vec2 hit=mix(source,eye,height/(height+max(.01,cameraPosition.y)));
    vec2 axis=(eye-source)/max(.001,length(eye-source));
    vec2 delta=point-hit;
    vec2 spot=vec2(dot(delta,vec2(axis.y,-axis.x))/width,dot(delta,axis)/reach);
    float d=dot(spot,spot);
    return exp(-d)+.156*exp(-d*.24);
  }
  ${photoProjectionGlsl}
`;

const plainFloorGlsl = `
  float fade = 1.0 - smoothstep(0.3, mix(3.1, 2.56, studioFinish), length(vFloorPosition.xz));
  float strength = mix(0.25, 0.17, studioFinish) * fade * reflectionStrength;
  gl_FragColor.rgb = mix(vec3(0.0035, 0.0035, 0.0045), gl_FragColor.rgb, strength);
`;

export function applyStudioReflection(
  material: THREE.ShaderMaterial,
  room: boolean,
  mobile: boolean,
) {
  material.uniforms.reflectionStrength = { value: 1 };
  material.uniforms.studioFinish = { value: 0 };
  if (room) {
    Object.assign(material.uniforms, getStudioProjection(mobile).uniforms, {
      studioConcrete: { value: studioTexture('floor.jpg').texture },
      studioWheelTouch: {
        value: Array.from({ length: 4 }, () => new THREE.Vector2()),
      },
      studioChassis: { value: new THREE.Vector4(0, 0, 1, 2) },
      district: { value: 0 },
      garageTube: { value: new THREE.Vector3(mobile ? -1.78 : -3.21, -5.1, mobile ? 5.89 : 3.53) },
      studioCarReady: { value: 0 },
      studioCarMirrorWeight: { value: 1 },
      studioDusk: { value: 0 },
      garageStudioDim: { value: 0 },
      garageStudioBlackout: { value: 0 },
      afterHoursGrounding: { value: 0 },
      afterHoursHeadSpill: { value: new THREE.Vector3() },
      afterHoursTailSpill: { value: new THREE.Vector2() },
      afterHoursLampOrigin: { value: new THREE.Vector2(2.13, 2.04) },
      garageStudioLow: { value: 0 },
      garageStudioPass: { value: 0 },
      garageStudioLamps: { value: 0 },
      extendedLamp: { value: 0 },
      studioPaint: { value: new THREE.Color('#cf2428') },
      studioSecondReady: { value: 0 },
      studioSecondChassis: { value: new THREE.Vector4(0, 0, 1, 2) },
      studioSecondTouch: {
        value: Array.from({ length: 4 }, () => new THREE.Vector2()),
      },
    });
  }
  material.vertexShader = material.vertexShader.replace('varying vec4 vUv;', varying).replace(
    'vUv = textureMatrix * vec4( position, 1.0 );',
    `vUv = textureMatrix * vec4( position, 1.0 );
       vFloorPosition = (modelMatrix * vec4(position, 1.0)).xyz;`,
  );
  material.fragmentShader = material.fragmentShader
    .replace(
      'varying vec4 vUv;',
      varying +
        ' uniform float reflectionStrength; uniform float studioFinish;' +
        (room ? roomUniforms : ''),
    )
    .replace(
      '#include <tonemapping_fragment>',
      `${room ? floorGlsl : plainFloorGlsl}
       #include <tonemapping_fragment>`,
    );
}
