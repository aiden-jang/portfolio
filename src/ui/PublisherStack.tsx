import { upper, lower, independent } from './engineeringPaths';
import { Beacon, Field, Threads } from './SignalPaths';
import './publisher-stack.css';

export function PublisherStack({ step, legacy = false }: { step: number; legacy?: boolean }) {
  return (
    <div className="rewrite-stack" role="group" aria-label="Example inventory" data-phase={step}>
      <Field name="inventory">
        <g className="inventory-inherited">
          <Threads name="inventory" paths={upper} />
        </g>
        <g className="inventory-override">
          {legacy ? (
            <Threads name="inventory" paths={lower} tone="ice" />
          ) : (
            <>
              <path d="M68 182C251 182 215 280 286 280" stroke="#7792b8" strokeDasharray="3 8" />
              <Threads name="inventory" tone="ice" paths={independent} />
              <circle cx="286" cy="280" r="4" fill="#aec9ff" />
            </>
          )}
        </g>
        <Beacon name="inventory" x={68} y={182} slot={0} size={102} />
        <Beacon name="inventory" x={531} y={76} slot={1} />
        <Beacon name="inventory" x={531} y={280} slot={2} tone="ice" />
      </Field>
      <div className="inventory-origin">
        <span>{legacy ? 'Placeholder' : 'Campaign'}</span>
        <b>Daybreak</b>
      </div>
      <div className="inventory-a">
        <span>{legacy ? 'Item A' : 'Inherited'}</span>
        <b>Daybreak</b>
      </div>
      <div className="inventory-b">
        <span>{legacy ? 'Item B' : 'Override'}</span>
        <b>Evening</b>
      </div>
    </div>
  );
}
