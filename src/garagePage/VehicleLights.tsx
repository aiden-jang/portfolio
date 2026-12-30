import { CARS } from '../cars';
import { setVehicleLights } from '../garageStudio/lighting';
import { repaintStudio } from '../garageStudio/state';
import { useGarageStudy } from '../garageStudy/state';
import { useStudioPreset } from '../garageStudy/useStudioPreset';
import { lowLight } from '../lighting';
import { ControlIcon } from '../ui/ControlIcon';

export function VehicleLights({ id, waiting }: { id: number; waiting: boolean }) {
  const preset = useStudioPreset();
  const on = useGarageStudy((state) => state.lamps) ?? lowLight(preset);
  const label = CARS[id].drs ? 'Rear rain light' : 'Vehicle lights';
  return (
    <button
      type="button"
      className="bay-lamps"
      disabled={waiting}
      role="switch"
      aria-label={label}
      aria-checked={on}
      title={`Turn ${on ? 'off' : 'on'} ${label.toLowerCase()}`}
      onClick={() => {
        setVehicleLights(!on);
        repaintStudio();
      }}
    >
      <ControlIcon name={on ? 'lampsOn' : 'lampsOff'} />
    </button>
  );
}
