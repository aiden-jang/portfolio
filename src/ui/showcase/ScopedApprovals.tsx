import evidence from './approval-decisions.json';
import './scoped-approvals.css';

export function ScopedApprovals() {
  const { rule, inside, outside } = evidence;
  return (
    <section className="scope-study" aria-labelledby="scope-title">
      <header>
        <div>
          <h4 id="scope-title">What an approval covers</h4>
          <p>
            One grant for <code>{rule.program}</code> inside <code>{rule.target}/</code> and its
            subfolders.
          </p>
        </div>
        <span>Recorded decisions</span>
      </header>
      <dl className="scope-decisions">
        {[inside, outside].map(({ command, target, decision }) => (
          <div key={command} data-decision={decision}>
            <dt>
              <code>
                {rule.program} <span>{target}</span>
              </code>
            </dt>
            <dd>{decision === 'auto-approved' ? 'Approval reused' : 'Fresh approval needed'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
