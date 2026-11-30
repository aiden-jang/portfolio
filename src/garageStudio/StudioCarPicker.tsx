import { F40_INDEX } from '../config';
import { f40PickerWarmup } from './f40Warmup';
import { clearSignatureBookmark } from './studioTour';
import { useEffect, useRef, useState } from 'react';
import { captureScene } from '../ui/photo/capture';
import { useAppStore } from '../store';
import { CarBrowser } from '../ui/CarBrowser';
import { chooseStudioCar } from './matchedSwap';
import { repaintStudio } from './state';

export function StudioCarPicker({
  onClose,
  returnFocus,
  matched,
}: {
  matched: boolean;
  onClose: () => void;
  returnFocus: HTMLButtonElement | null;
}) {
  const selection = useRef<number | null>(null);
  const [still, setStill] = useState('');
  useEffect(() => {
    const { isCarLoading, carLoadError } = useAppStore.getState();
    if (!matched || isCarLoading || carLoadError) return;
    const warmFrame = requestAnimationFrame(() => f40PickerWarmup.dispatchEvent(new Event('open')));
    let current = true;
    let url = '';
    void captureScene().then(
      (blob) => {
        if (!current) return;
        url = URL.createObjectURL(blob);
        setStill(url);
      },
      () => {},
    );
    return () => {
      current = false;
      cancelAnimationFrame(warmFrame);
      if (selection.current !== F40_INDEX) f40PickerWarmup.dispatchEvent(new Event('cancel'));
      if (url) URL.revokeObjectURL(url);
    };
  }, [matched]);
  return (
    <CarBrowser
      returnFocus={returnFocus}
      matched={matched}
      still={still}
      onChoose={(car) => {
        selection.current = car;
      }}
      onClose={() => {
        onClose();
        if (selection.current !== null) {
          clearSignatureBookmark();
          chooseStudioCar(selection.current);
        }
        requestAnimationFrame(() => returnFocus?.focus({ preventScroll: true }));
        repaintStudio();
      }}
    />
  );
}
