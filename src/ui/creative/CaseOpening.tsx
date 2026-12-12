import example from '../../data/iodineExample.json';
import { RecoveryEditor } from '../showcase/IodinePresentation';
import { UndoAgentContext } from '../showcase/UndoAgentContext';
import '../showcase/depth-section.css';
import './case-opening.css';

export function IodineCaseOpening({
  role,
  restored,
  onToggleEdit,
}: {
  role: string;
  restored: boolean;
  onToggleEdit?: () => void;
}) {
  return (
    <section className="iodine-case-evidence" aria-label="Recorded Iodine edit recovery">
      <RecoveryEditor restored={restored} inspectable onToggleEdit={onToggleEdit} />
      <UndoAgentContext restored={restored} announce />
      <div className="iodine-case-notes">
        <p>{role}</p>
        <a href={example.source + '#L92-L107'} target="_blank" rel="noopener noreferrer">
          View Iodine’s restore code
        </a>
      </div>
    </section>
  );
}
