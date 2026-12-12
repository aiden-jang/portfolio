import { memo, useEffect, useId, useState } from 'react';
import { migrationSteps } from './migrationTransaction';

const mobileQuery = '(max-width: 767px)';
const mobile = {
  width: 368,
  height: 198,
  x: 50,
  gap: 48,
  scale: 0.44,
  pitch: 53,
  bend: 12,
  dots: [0.155, 0.08, 0.118],
};
const desktop = {
  width: 1006,
  height: 264,
  x: 166,
  gap: 61,
  scale: 0.94,
  pitch: 40,
  bend: 76,
  dots: [0.17, 0.81, 0.12],
};
const plate = 'M-84 0Q-90 -4 -81 -8L-10 -40Q0 -44 10 -40L81 -8Q90 -4 84 0L9 34Q0 38 -9 34Z';
const wall = 'M-86 -4L-86 8Q-86 11 -80 14L-10 46Q0 50 10 46L80 14Q86 11 86 8V-4L0 32Z';

const Materials = memo(function Materials({ prefix }: { prefix: string }) {
  return (
    <defs>
      <pattern id={prefix + 'grid'} width="21" height="12" patternUnits="userSpaceOnUse">
        <g fill="#aac6ce" opacity=".22">
          <circle cx="1" cy="1" r=".8" />
          <circle cx="11.5" cy="7" r=".8" />
        </g>
      </pattern>
      {migrationSteps.map(({ color, label }, i) => (
        <linearGradient key={label} id={prefix + i} x1=".1" y1="0" x2=".8" y2="1">
          <stop stopColor={color} stopOpacity=".54" />
          <stop offset=".46" stopColor={color} stopOpacity=".28" />
          <stop offset="1" stopColor={color} stopOpacity=".12" />
        </linearGradient>
      ))}
    </defs>
  );
});

const RecordLayer = memo(function RecordLayer({
  index,
  prefix,
}: {
  index: number;
  prefix: string;
}) {
  const { icon, color } = migrationSteps[index];
  return (
    <g stroke={color} strokeWidth="1.4" strokeLinejoin="round">
      <path d={wall} fill={color} fillOpacity=".23" />
      <path d={plate} fill={'url(#' + prefix + index + ')'} />
      <path d={plate} transform="translate(0 -1) scale(.83)" fill="none" opacity=".64" />
      <path
        d={icon}
        transform="matrix(1.7 .78 -1.7 .78 0 -22)"
        fill="none"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M-74 8l38 17M20 35l11-5M37 27l4-2M46 23l4-2"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </g>
  );
});

export function MigrationDiagram({ progress }: { progress?: number[] }) {
  const prefix = useId();
  const [compact, setCompact] = useState(
    () => globalThis.matchMedia?.(mobileQuery).matches ?? false,
  );
  useEffect(() => {
    const query = window.matchMedia?.(mobileQuery);
    const resize = () => setCompact(query.matches);
    query?.addEventListener('change', resize);
    return () => query?.removeEventListener('change', resize);
  }, []);
  const { width, height, x, gap, scale, pitch, bend, dots } = compact ? mobile : desktop;
  const y = height / 2 - 6;
  const a = x + 72 * scale;
  const b = width - a;
  return (
    <svg
      className="migration-diagram"
      aria-hidden="true"
      viewBox={'0 0 ' + width + ' ' + height}
      preserveAspectRatio="none"
    >
      <Materials prefix={prefix} />
      <rect width="100%" height="100%" fill={'url(#' + prefix + 'grid)'} />
      {migrationSteps.map(({ color, label }, i) => {
        const track = y + (i - 1) * gap;
        const layer = y + (i - 1) * pitch * scale;
        const route = [
          'M',
          a,
          layer,
          'C',
          a + bend,
          layer,
          a + bend * 0.7,
          track,
          a + bend * 1.6,
          track,
          'L',
          b - bend * 1.6,
          track,
          'C',
          b - bend * 0.7,
          track,
          b - bend,
          layer,
          b,
          layer,
        ].join(' ');
        const distance = progress?.[i] ?? dots[i];
        return (
          <g key={label} stroke={color} fill="none">
            <path d={route} opacity=".14" strokeWidth="5" />
            <path d={route} opacity=".62" strokeWidth="1.35" />
            <path d={route} strokeWidth="2" strokeDasharray="1 9" opacity=".7" />
            {(compact ? [width - 107] : [348, width - 348]).map((px) => (
              <path
                key={px}
                transform={'translate(' + px + ' ' + track + ')'}
                d="M-5 -4L0 0 -5 4"
                strokeWidth="1.8"
              />
            ))}
            {distance > 0 && distance < 1 && (
              <g strokeDasharray=".01 110" strokeDashoffset={-100 * distance} strokeLinecap="round">
                <path d={route} pathLength={100} strokeWidth={compact ? 7 : 10} stroke="white" />
                <path d={route} pathLength={100} strokeWidth={compact ? 5 : 8} />
              </g>
            )}
          </g>
        );
      })}
      {[x, width - x].map((cx, side) => (
        <g key={cx} transform={'translate(' + cx + ' ' + y + ') scale(' + scale + ')'}>
          {[2, 1, 0].map((i) => {
            const amount = progress?.[i] ?? 0;
            const strength = side === 0 ? 1 - amount : amount;
            return (
              <g
                key={i}
                transform={'translate(0 ' + (i - 1) * pitch + ')'}
                stroke={migrationSteps[i].color}
                strokeWidth="1.4"
              >
                <path d={wall} fill="#15252f" opacity=".82" strokeOpacity=".47" />
                <path d={plate} fill="#0c171e" strokeOpacity=".65" strokeDasharray="3 3" />
                <g opacity={0.09 + 0.91 * strength}>
                  <RecordLayer prefix={prefix} index={i} />
                </g>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
