import { memo, type ReactNode } from 'react';
import './signal-paths.css';

type Ink = 'ember' | 'ice';
const hues = {
  ember: ['#647fc9', '#c1cdff', '#ff8e68', '#ff552d', '#ffaf71'],
  ice: ['#556cbc', '#8caaef', '#c0d8ff', '#6f99f8', '#b0cfff'],
};

export function Field({
  name,
  children,
  height = 370,
}: {
  name: string;
  children: ReactNode;
  height?: number;
}) {
  return (
    <svg
      className={name === 'handoff' ? 'engineering-preview-art path-field' : 'path-field'}
      aria-hidden="true"
      viewBox={'0 0 700 ' + height}
      fill="none"
    >
      <defs>
        {(['ember', 'ice'] as const).map((tone) => (
          <g key={tone}>
            <linearGradient id={name + '-' + tone} gradientUnits="userSpaceOnUse" x1="0" x2="700">
              {hues[tone].map((c, i) => (
                <stop key={i} offset={i / 4} stopColor={c} />
              ))}
            </linearGradient>
            <radialGradient id={name + '-light-' + tone}>
              <stop stopColor="#fff9d9" />
              <stop offset=".035" stopColor={tone === 'ember' ? '#ff9a4d' : '#abcaff'} />
              <stop
                offset=".16"
                stopColor={tone === 'ember' ? '#ff531b' : '#4c7bff'}
                stopOpacity=".48"
              />
              <stop
                offset=".52"
                stopColor={tone === 'ember' ? '#ff3700' : '#344cdc'}
                stopOpacity=".15"
              />
              <stop
                offset="1"
                stopColor={tone === 'ember' ? '#fa3c00' : '#325dff'}
                stopOpacity="0"
              />
            </radialGradient>
          </g>
        ))}
      </defs>
      {children}
    </svg>
  );
}

export function Beacon({
  name,
  x,
  y,
  tone = 'ember',
  size = 70,
  slot,
}: {
  name: string;
  x: number;
  y: number;
  tone?: Ink;
  size?: number;
  slot?: number;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r={size} fill={'url(#' + name + '-light-' + tone + ')'} />
      <circle r="10.5" stroke={tone === 'ember' ? '#ff9879' : '#a4c5ff'} opacity=".62" />
      <circle r="4.5" fill="#fffbe7" data-terminal={slot} />
    </g>
  );
}

type Curve = { name: string; paths: string[]; tone?: Ink; trail?: boolean };
export const Threads = memo(function Threads({ name, paths, tone = 'ember', trail = true }: Curve) {
  return (
    <g stroke={'url(#' + name + '-' + tone + ')'} strokeLinecap="round">
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          strokeWidth={i % 6 === 0 ? 1.4 : 0.95}
          opacity={0.24 + ((i * 13) % 17) / 32}
        />
      ))}
      {trail &&
        [0.25, 0.65].map((v, i) => (
          <path
            key={v}
            className="path-current"
            d={paths[Math.floor(paths.length * v)]}
            pathLength="100"
            stroke={tone === 'ember' ? '#ffcea2' : '#e5f3ff'}
            strokeWidth="2"
            style={{ animationDelay: i ? '-3s' : '-1.1s' }}
          />
        ))}
    </g>
  );
});
