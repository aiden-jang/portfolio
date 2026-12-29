import { Field, Threads } from '../SignalPaths';
import { upper, independent, transferRows } from '../engineeringPaths';

export function EngineeringArt({ migrations }: { migrations: boolean }) {
  const ends = migrations
    ? transferRows.flatMap(({ origin }) => [
        [73, origin],
        [627, origin],
      ])
    : [
        [68, 182],
        [531, 76],
        [531, 280],
      ];
  return (
    <Field name="handoff" height={migrations ? 406 : 370}>
      <g className="engineering-guides">
        {migrations ? (
          transferRows.map(({ roads, label, y }) => (
            <g key={label}>
              <Threads name="handoff" paths={roads} tone="ice" trail={false} />
              <g transform="translate(700 0) scale(-1 1)">
                <Threads name="handoff" paths={roads} />
              </g>
              <text x="350" y={y + 8} textAnchor="middle" fill="#e5eeff" fontSize="26">
                {label}
              </text>
            </g>
          ))
        ) : (
          <>
            <Threads name="handoff" paths={upper} />
            <path d="M68 182C251 182 215 280 286 280" stroke="#7792b8" strokeDasharray="3 8" />
            <Threads name="handoff" paths={independent} tone="ice" />
            <g fontSize="28" fill="#e5eeff">
              <text x="25" y="234">
                Campaign
              </text>
              <text x="560" y="84">
                Inherited
              </text>
              <text x="560" y="288">
                Override
              </text>
            </g>
          </>
        )}
        {ends.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={migrations ? 44 : 76}
            fill={
              'url(#handoff-light-' + ((migrations ? i % 2 === 0 : i === 2) ? 'ice' : 'ember') + ')'
            }
          />
        ))}
      </g>
      {ends.map(([x, y], i) => (
        <circle key={i} data-slot={i} cx={x} cy={y} r="5" fill="#fff9eb" />
      ))}
    </Field>
  );
}
