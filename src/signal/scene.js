// The same materials appear in the mirror, the lens buffer and on screen.
// Keep intermediate colors linear. Apply Three's exact sRGB transfer only
// on the final surface without compiling a second copy of every program.
const display = { value: 0 };

// The hero grade fades to zero during the move into Work. Garage uses the same optics.
export const heroGrade = { value: 0 };
const prepared = new WeakSet();
export function sharePrograms(root) {
  if (root.isScene)
    root.onBeforeRender = (renderer, scene, camera, target) => {
      display.value = target ? 0 : 1;
    };
  root.traverse((part) => {
    const mat = part.material;
    if (!mat || prepared.has(mat) || Array.isArray(mat)) return;
    prepared.add(mat);
    const compile = mat.onBeforeCompile,
      key = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => key + '|display';
    mat.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.finalDisplay = display;
      shader.uniforms.heroGrade = heroGrade;
      shader.fragmentShader =
        'uniform float heroGrade; uniform float finalDisplay;\n' +
        shader.fragmentShader.replace(
          '#include <colorspace_fragment>',
          'if(finalDisplay>.5)gl_FragColor=sRGBTransferOETF(gl_FragColor);',
        );
    };
  });
}
