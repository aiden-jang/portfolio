import { activeOrbit } from './state';
import { useGarageStudy } from '../garageStudy/state';
import { standaloneGarage } from '../garagePage/standalone';
import { openRearLouvers, selectExhibit } from '../garageExhibits/select';
import { selectMechanical } from '../garageExhibits/mechanical';
import { startBumperGlide } from '../garageStudy/glide';
import { showSignature } from '../garageStudy/signature';
import {
  clearSignatureBookmark,
  restoreStudioSnapshot,
  takeStudioSnapshot,
  useSignatureBookmark,
} from './studioTour';

const curated = {
  0: { title: 'Rear louvers', run: openRearLouvers },
  1: { title: 'Bumper glide', run: startBumperGlide },
  10: { title: 'Pop-up headlights', run: () => selectExhibit('lamps') },
  15: { title: 'DRS flap', run: () => selectMechanical('wings', 1) },
  20: { title: 'Brake reveal', run: () => selectExhibit('brakes') },
} as Partial<Record<number, { title: string; run: () => void }>>;

export function StudioSignature({
  car,
  available,
  waiting,
  onChoose,
}: {
  car: number;
  available: boolean;
  waiting: boolean;
  onChoose?: () => void;
}) {
  const snapshot = useSignatureBookmark((s) => s.snapshot);
  const current = curated[car];
  const views: Partial<Record<number, string>> = {
    4: 'Front quarter',
    5: 'Side view',
    18: Math.cos(activeOrbit().yaw) < 0 ? 'Front quarter' : 'Rear quarter',
  };
  const view = standaloneGarage ? views[car] : undefined;
  const name = snapshot ? 'Previous view' : (current?.title ?? view ?? 'Signature view');
  if (!available && !snapshot) return null;
  return (
    <button
      className="studio-signature-action"
      type="button"
      disabled={waiting}
      onClick={(event) => {
        const rail = event.currentTarget.closest('.garage-studio');
        onChoose?.();
        if (snapshot) {
          restoreStudioSnapshot(snapshot);
          clearSignatureBookmark();
        } else {
          const snapshot = takeStudioSnapshot();
          snapshot.focus = event.currentTarget;
          useSignatureBookmark.setState({ snapshot });
          const { look } = useGarageStudy.getState();
          if (current) current.run();
          else showSignature(car, view === 'Front quarter');
          if (standaloneGarage) useGarageStudy.setState({ look });
          queueMicrotask(() => {
            if (document.activeElement === document.body)
              rail
                ?.querySelector<HTMLButtonElement>('.bay-return, .studio-signature-action')
                ?.focus({ preventScroll: true });
          });
        }
      }}
    >
      {name}
    </button>
  );
}
