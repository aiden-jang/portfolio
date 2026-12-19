import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useAppStore } from '../store';
import { CAR_OUTLINE_EVENT } from '../ui/showcase/opening/showroomRise';
import { carMatte } from './carMatte';

export function useCarMatte() {
  const { gl, camera, size, get } = useThree();
  const lift = useRef(0);
  const drawn = useRef<() => void>();
  useLayoutEffect(() => {
    const stage = gl.domElement.closest<HTMLElement>('.portfolio-scene');
    if (!stage) return;
    let version = 0;
    let requested = false;
    let url: string | undefined;
    const clear = () => {
      version++;
      requested = false;
      stage.style.removeProperty('--car-matte');
      if (url) URL.revokeObjectURL(url);
      url = undefined;
    };
    const prepare = () => {
      const { refs, isCarLoading } = useAppStore.getState();
      if (requested || !refs.carModel || isCarLoading) return;
      requested = true;
      const frame = version;
      const shot = camera.clone();
      shot.projectionMatrix.elements[9] -= lift.current;
      void carMatte(gl, shot, refs.carModel)
        .then((result) => {
          if (frame !== version) return;
          if (!result) return clear();
          url = URL.createObjectURL(result.blob);
          stage.style.setProperty('--car-matte', `url("${url}"), ${result.floor}`);
        })
        .catch(() => {
          // A lost context can still use the feathered poster transition.
          if (frame === version) clear();
        });
    };
    drawn.current = () => {
      if (requested) clear();
      if (get().frameloop === 'never' && document.documentElement.dataset.openingRise === 'car')
        prepare();
    };
    // Resizing clears WebGL's drawing buffer even while the render loop is parked.
    const redraw = requestAnimationFrame(() => {
      const { frameloop, advance, clock } = get();
      const root = document.documentElement;
      if (
        frameloop === 'never' &&
        root.hasAttribute('data-showroom-parked') &&
        (root.dataset.openingRise === 'car' || root.hasAttribute('data-before-globe-cut')) &&
        useAppStore.getState().refs.carModel
      )
        advance(clock.elapsedTime, false);
    });
    window.addEventListener(CAR_OUTLINE_EVENT, prepare);
    return () => {
      cancelAnimationFrame(redraw);
      window.removeEventListener(CAR_OUTLINE_EVENT, prepare);
      drawn.current = undefined;
      clear();
    };
  }, [gl, camera, get, size.width, size.height]);
  return { lift, drawn };
}
