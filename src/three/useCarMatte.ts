import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useAppStore } from '../store';
import { CAR_OUTLINE_EVENT } from '../ui/showcase/opening/showroomRise';
import { carMatte } from './carMatte';

function needsMatte() {
  const root = document.documentElement;
  return (
    root.hasAttribute('data-showroom-parked') &&
    (root.dataset.openingRise === 'car' || root.hasAttribute('data-before-globe-cut'))
  );
}

export function useCarMatte() {
  const { gl, camera, size, get, frameloop } = useThree();
  const lift = useRef(0);
  const drawn = useRef<() => void>();
  useLayoutEffect(() => {
    // A resize clears the parked drawing buffer. Entering the parked state alone must not redraw it.
    if (get().frameloop !== 'never') return;
    const redraw = requestAnimationFrame(() => {
      const state = get();
      if (state.frameloop === 'never' && needsMatte() && useAppStore.getState().refs.carModel)
        state.advance(state.clock.elapsedTime, false);
    });
    return () => cancelAnimationFrame(redraw);
  }, [get, size.width, size.height]);

  useLayoutEffect(() => {
    if (frameloop !== 'never') return;
    const stage = gl.domElement.closest<HTMLElement>('.portfolio-scene');
    if (!stage) return;
    let pending = 0;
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
      pending = 0;
      const state = get();
      // Fiber can drain queued frames even after switching to manual rendering.
      if (state.frameloop !== 'never' || state.internal.frames > 0 || !needsMatte()) return;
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
    const schedule = () => {
      if (!pending && !requested) pending = requestAnimationFrame(prepare);
    };
    drawn.current = () => {
      if (requested) clear();
      schedule();
    };
    schedule();
    window.addEventListener(CAR_OUTLINE_EVENT, schedule);
    return () => {
      cancelAnimationFrame(pending);
      window.removeEventListener(CAR_OUTLINE_EVENT, schedule);
      drawn.current = undefined;
      clear();
    };
  }, [gl, camera, get, frameloop, size.width, size.height]);
  return { lift, drawn };
}
