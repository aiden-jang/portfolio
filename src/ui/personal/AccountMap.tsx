import { ControlIcon } from '../ControlIcon';

import { apps } from './demoData';

const paths = [
  'M110 86C202 86 194 185 286 185',
  'M462 86C370 86 378 185 286 185',
  'M110 284C202 284 194 185 286 185',
  'M462 284C370 284 378 185 286 185',
];

function AppIcon({ name }: { name: (typeof apps)[number] }) {
  switch (name) {
    case 'worth':
      return 'w';
    case 'wherever':
      return 'w.';
    case 'owewell':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="white" d="M5 2h14v20l-2-2-2 2-3-2-3 2-2-2-2 2Z" />
          <path stroke="#1e6651" strokeWidth="1.6" d="M8 8h8m-8 4h8m-8 4h5" />
        </svg>
      );
    case 'bloomnote':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <ellipse
              key={angle}
              fill="#254b3e"
              cx="12"
              cy="6"
              rx="3.3"
              ry="5.4"
              transform={'rotate(' + angle + ' 12 12)'}
            />
          ))}
          <circle fill="#f4eedf" cx="12" cy="12" r="2.4" />
        </svg>
      );
  }
}

export function AccountMap({
  choice,
  choose,
  session,
}: {
  session: string;
  choice: number;
  choose: (index: number) => void;
}) {
  return (
    <div className="pp-map">
      <svg viewBox="0 0 572 370" fill="none" strokeLinecap="round" aria-hidden="true">
        {paths.map((d, i) => (
          <path
            d={d}
            key={d}
            stroke={choice === i ? '#f1f7ff' : '#94b6f1'}
            strokeDasharray={choice === i ? 'none' : '4 7'}
            strokeWidth={choice === i ? 4 : 1.7}
            opacity=".55"
          />
        ))}
      </svg>
      {apps.map((app, i) => (
        <button
          className="pp-node"
          key={app}
          type="button"
          aria-label={'Open ' + app + ' as Alex'}
          onClick={() => choose(i)}
          aria-pressed={choice === i}
        >
          <span>
            <AppIcon name={app} />
          </span>
          {app}
        </button>
      ))}
      <div className="pp-avatar" data-session={session} aria-hidden="true">
        AL
        <span>
          {session === 'Valid' ? <ControlIcon name="check" /> : session === 'Expired' ? '×' : '?'}
        </span>
      </div>
    </div>
  );
}
