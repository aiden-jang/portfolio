import { transferRows as rows } from './engineeringPaths';
import { Beacon, Field, Threads } from './SignalPaths';

type Transfer = {
  progress?: number[];
  active?: number | null;
  failed?: number | null;
  onFail?: (index: number) => void;
};

export function MigrationDiagram({ progress, active, failed, onFail }: Transfer) {
  return (
    <div className="migration-diagram" role="group" aria-label="Simulate a failure">
      <Field name="migration" height={406}>
        {[73, 627].map((x) => (
          <ellipse
            key={x}
            cx={x}
            cy="201"
            rx="43"
            ry="127"
            stroke="#749bdb"
            strokeWidth="1"
            strokeDasharray="1 7"
            opacity=".62"
          />
        ))}
        {rows.map(({ roads, y, origin }, i) => {
          const moved = progress?.[i] ?? 0;
          return (
            <g key={y}>
              <g opacity={1 - 0.62 * moved}>
                <Threads
                  name="migration"
                  paths={roads}
                  tone={failed === i ? 'ember' : 'ice'}
                  trail={active === i}
                />
                <Beacon name="migration" x={73} y={origin} slot={i * 2} tone="ice" size={49} />
              </g>
              <g transform="translate(700 0) scale(-1 1)" opacity={0.48 + 0.52 * moved}>
                <Threads name="migration" paths={roads} trail={active === i} />
              </g>
              <g opacity={0.4 + 0.6 * moved}>
                <Beacon name="migration" x={627} y={origin} slot={i * 2 + 1} size={49} />
              </g>
              <circle cx="251" cy={y} r="3" fill={failed === i ? '#ff7244' : '#b3ccff'} />
              <circle cx="449" cy={y} r="3" fill={moved ? '#ffad6d' : '#647fa9'} />
              <path d={'M275 ' + (y + 35) + 'h150'} stroke="#97b5e4" strokeOpacity=".27" />
              <path
                d={'M275 ' + (y + 35) + 'h150'}
                stroke="#ff7750"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - moved}
                strokeWidth="2"
              />
            </g>
          );
        })}
      </Field>
      <div className="migration-accounts">
        <span>Source</span>
        <span>Destination</span>
      </div>
      {rows.map(({ label, y }, i) => (
        <button
          type="button"
          aria-label={'Simulate a failure at ' + label}
          key={label}
          style={{ top: (y / 406) * 100 + '%' }}
          data-active={active === i}
          data-failed={failed === i}
          onClick={() => onFail?.(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
