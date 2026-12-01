import { RepeatWrapping, TextureLoader, type MeshBasicMaterial, type Texture } from 'three';

export async function loadSatellite(signal: AbortSignal) {
  const loader = new TextureLoader();
  const resolution = matchMedia('(max-width: 767px)').matches ? '-small' : '';
  async function load(path: string) {
    const response = await fetch(path, { signal });
    if (!response.ok) throw Error('Satellite imagery unavailable');
    const url = URL.createObjectURL(await response.blob());
    try {
      signal.throwIfAborted();
      return await loader.loadAsync(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const results = await Promise.allSettled([
    load(`/projects/satellite-terrain${resolution}.webp`),
    load('/projects/satellite-lights.webp'),
  ]);
  if (results[0].status !== 'fulfilled' || results[1].status !== 'fulfilled') {
    for (const result of results) if (result.status === 'fulfilled') result.value.dispose();
    return;
  }
  const terrain = results[0].value;
  const lights = results[1].value;
  for (const texture of [terrain, lights]) {
    texture.wrapS = RepeatWrapping;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }
  return { terrain, lights };
}

export type SatelliteTextures = { terrain: Texture; lights: Texture };

export function paintSatellite(
  material: MeshBasicMaterial,
  { terrain, lights }: SatelliteTextures,
  focus: { value: number },
) {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    shader.uniforms.uTerrain = { value: terrain };
    shader.uniforms.uCityLights = { value: lights };
    shader.uniforms.uSatelliteFocus = focus;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `
        uniform sampler2D uTerrain;
        uniform sampler2D uCityLights;
        uniform float uSatelliteFocus;
        void main() {
      `,
      )
      .replace(
        '#include <alphamap_fragment>',
        `
        vec2 surfaceUV = vec2(atan(n.x, n.z) / radians(360.0) + 0.5,
          asin(clamp(n.y, -1.0, 1.0)) / radians(180.0) + 0.5);
        vec3 source = texture2D(uTerrain, surfaceUV).rgb;
        float emission = pow(smoothstep(.065, .85, texture2D(uCityLights, surfaceUV).r), 1.28);
        float sunlit = smoothstep(-.12, .41, solar);
        float land = smoothstep(-.020, .060, source.r - source.b);
        vec3 terrainColor = pow(source, vec3(.73));
        float value = dot(terrainColor, vec3(.29, .55, .16));
        terrainColor = mix(vec3(value), terrainColor, .68) * vec3(1.09, 1.075, 1.02);
        vec3 sea = mix(vec3(.029, .075, .105), vec3(.12, .27, .33), source.b);
        vec3 day = mix(sea, terrainColor, land);
        vec3 dusk = day * vec3(.49, .57, .66) + vec3(.026, .035, .049)
          + emission * vec3(.74, .55, .27);
        vec3 globeColor = mix(dusk, day * 1.04, sunlit)
          * mix(.68, 1., smoothstep(0., .70, facing));
        globeColor *= mix(.84, .98, uSatelliteFocus);
        globeColor = clamp(globeColor, 0., 1.);
        vec3 linearColor = mix(globeColor / 12.92, pow((globeColor + .055) / 1.055, vec3(2.4)),
          step(vec3(.04045), globeColor));
        diffuseColor.rgb = mix(linearColor, vec3(.2, .43, .58), visibleLine * .45);
        #include <alphamap_fragment>
      `,
      );
  };
  material.customProgramCacheKey = () => key + '-satellite';
}
