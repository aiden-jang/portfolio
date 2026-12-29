import { useGarageExhibit } from '../garageExhibits/state';
import { repaintStudio } from '../garageStudio/state';
import { useAppStore } from '../store';
import './bay-context.css';

export function BayContext({ waiting }: { waiting: boolean }) {
  const { exhibit, shot, after } = useGarageExhibit();
  const raised = useAppStore((s) => s.headlightsRaised);
  const drs = useAppStore((s) => s.drsOpen);
  const options = {
    brakes: after ? 'Straighten wheel' : 'Turn wheel',
    wear: after ? 'Clean' : 'Race wear',
    cockpit: after ? 'Exterior' : 'Cockpit',
    lamps: raised ? 'Lower headlights' : 'Raise headlights',
    wings: shot === 1 ? (drs ? 'Close DRS' : 'Open DRS') : null,
  };
  const label = options[exhibit as keyof typeof options];
  return (
    <div className="bay-context">
      {label && (
        <button
          type="button"
          disabled={waiting}
          onClick={() => {
            if (exhibit === 'lamps') useAppStore.getState().toggleHeadlights();
            else if (exhibit === 'wings') useAppStore.getState().toggleDRS();
            else useGarageExhibit.setState({ after: !after });
            repaintStudio();
          }}
        >
          {label}
        </button>
      )}
    </div>
  );
}
