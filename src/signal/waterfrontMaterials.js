import reflection from './shaders/waterfront.glsl?raw';
import trim from './shaders/trim.glsl?raw';

export function finish(material, surface, river) {
  material.defines['WATERFRONT_' + surface] = 1;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.panorama = { value: river };
    shader.vertexShader =
      'varying vec3 panelPosition;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n panelPosition = (modelMatrix * vec4(transformed, 1.)).xyz;',
      );
    shader.fragmentShader =
      'varying vec3 panelPosition;\nuniform sampler2D panorama;\n' +
      reflection +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        trim + '#include <opaque_fragment>',
      );
  };
}

export function windowGlass(material, opacity, river) {
  material.color.set(0x1c2c3c);
  material.opacity = opacity;
  material.metalness = 0.09;
  material.roughness = 0.12;
  material.envMapIntensity = 0.75;
  finish(material, 'GLASS', river);
}

export function tire(material) {
  material.metalness = 0;
  material.roughness = 0.86;
  material.envMapIntensity = 0.28;
}
