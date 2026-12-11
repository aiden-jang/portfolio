import { IodineDemo } from '../showcase/IodineDemo';
import { useContext } from 'react';
import example from '../../data/iodineExample.json';
import { IodineSession } from '../showcase/iodine-session';
import { RecoveryEditor } from '../showcase/IodinePresentation';
import { UndoAgentContext } from '../showcase/UndoAgentContext';
import '../showcase/depth-section.css';
import './case-opening.css';

export function BatchingCaseOpening() {
  return (
    <section className="batch-case-opening" aria-label="Ad Slot Details before and after">
      <dl className="batch-case-contract">
        <div>
          <dt>Before</dt>
          <dd>
            <strong>
              120 requests <span>·</span> <span>~60s</span>
            </strong>
            The browser fetched each linked line item separately.
          </dd>
        </div>
        <div>
          <dt>After</dt>
          <dd>
            <strong>
              1 request <span>·</span> <span>2s</span>
            </strong>
            The API returned the linked line items together.
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function IodineCaseOpening({ role }: { role: string }) {
  const { phase, setPhase } = useContext(IodineSession)!;
  const restored = phase === 'restored';
  return (
    <section className="iodine-case-evidence" aria-label="Recorded Iodine edit recovery">
      <RecoveryEditor
        restored={restored}
        inspectable
        onToggleEdit={() => setPhase(restored ? 'edited' : 'restored')}
      />
      <UndoAgentContext restored={restored} announce />
      <div className="iodine-case-notes">
        <p>{role}</p>
        <a href={example.source + '#L92-L107'} target="_blank" rel="noopener noreferrer">
          View Iodine’s restore code
        </a>
      </div>
      <details className="iodine-case-screenshot">
        <summary>Editor recording</summary>
        <IodineDemo />
      </details>
    </section>
  );
}
