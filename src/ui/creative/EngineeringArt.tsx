import { useId, type ReactNode } from 'react';
import { migrationSteps } from '../migrationTransaction';

const side = ['#28595b', '#16333a', '#6baead', '#183636', '#29494c', '#11272d'];
const stack = [
  [
    '#fff4d3',
    ['#fffcec', '#f9e8d4', '#fff9e8', '#efc089'],
    ['#67432e', '#d49965', '#fbd69d', '#99613d', '#75482c'],
  ],
  ['#97eada', ['#4d9c94', '#175053', '#082e32', '#416b72'], side],
  ['#75a7c4', ['#34576a', '#102335', '#142c3c', '#37667c'], side],
] as const;
const transfers = [
  [
    '#91ffdb',
    ['#74d7bc', '#21746c', '#143e40', '#20605c'],
    ['#173532', '#409e83', '#83dabe', '#28625b', '#113331'],
  ],
  [
    '#a3d6ff',
    ['#82c3ff', '#254567', '#182e47', '#356190'],
    ['#14223b', '#295988', '#78acce', '#295279', '#162d39'],
  ],
  [
    '#ffd29c',
    ['#eab470', '#846243', '#46301f', '#784b34'],
    ['#3c281d', '#8b6034', '#e8a360', '#986a42', '#3d3024'],
  ],
] as const;

function Stops({ colors }: { colors: readonly string[] }) {
  return colors.map((stopColor, i) => (
    <stop key={i} offset={i / (colors.length - 1)} stopColor={stopColor} />
  ));
}

function Glow({ id, color }: { id: string; color: string }) {
  return (
    <radialGradient id={id}>
      <stop stopColor={color} />
      <stop offset=".24" stopColor={color} stopOpacity=".55" />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

const screens = [
  <>
    <rect x="10" y="10" width="220" height="160" rx="7" fill="#fffff6" />
    <path d="M10 16q0-6 6-6h208q6 0 6 6v22H10Z" fill="#ad663e" />
    <path stroke="#ffebca" strokeWidth="6" d="M25 24h.1M38 24h.1M51 24h.1" />
    <rect x="23" y="51" width="82" height="103" rx="4" fill="#a8d1cb" />
    <circle cx="79" cy="77" r="14" fill="#ffdb8e" />
    <path d="M23 115L47 90 65 111 77 105 105 131V154H23Z" fill="#478b85" />
    <path d="M23 140L67 118 90 96 105 111V154H23Z" fill="#115054" />
    <path stroke="#4d3832" strokeWidth="10" d="M125 62h72" />
    <path stroke="#c7b89d" strokeWidth="6" d="M123 86h90M123 104h68" />
    <rect x="120" y="122" width="95" height="32" rx="5" fill="#105451" />
    <path stroke="#edffe4" strokeWidth="3.5" d="M145 138h43m-8-8 8 8-8 8" />
  </>,
  <>
    <rect x="9" y="9" width="222" height="162" rx="6" stroke="#bdfff1" opacity=".25" />
    <path
      stroke="#a5efdf"
      strokeWidth="5"
      d="M43 33H34Q27 33 27 40V78Q26 90 16 90Q27 91 27 102V140Q27 147 34 147H43 M197 33H206Q213 33 213 40V78Q214 90 224 90Q213 91 213 102V140Q213 147 206 147H197"
    />
    <path stroke="#ffca85" strokeWidth="10" d="M64 53h34M64 89h60M64 125h22" />
    <path stroke="#76e0d3" strokeWidth="10" d="M120 53h58M146 89h32M108 125h70" />
  </>,
  <>
    <rect x="9" y="9" width="222" height="162" rx="6" stroke="#acefff" />
    <path
      stroke="#8fbfc4"
      strokeWidth="1.5"
      opacity=".65"
      d="M9 41H231M9 73H231M9 105H231M9 137H231M44 9v162M161 9v162"
    />
    <path d="M9 73h222v32H9Z" fill="#74dfce" fillOpacity=".3" stroke="#97ebde" />
    <circle cx="26" cy="89" r="6" fill="#ffd294" />
    <path stroke="#baffea" strokeWidth="6" d="M60 89h87M179 89h31" />
    <path
      stroke="#a3ced3"
      strokeWidth="5"
      opacity=".8"
      d="M20 25h12M60 25h48M179 25h31M60 57h78M60 121h50M60 153h68"
    />
  </>,
];

function Plate({
  id,
  color,
  square,
  children,
}: {
  id: string;
  color: string;
  square: boolean;
  children?: ReactNode;
}) {
  const projection = square
    ? 'matrix(.96 .386 -.96 .386 0 -48.636)'
    : 'matrix(.96 .386 -.96 .386 -28.8 -81.06)';
  const rect = <rect width={square ? 126 : 240} height={square ? 126 : 180} rx={11} />;
  return (
    <>
      {[14, 12, 10, 8, 6, 4, 2].map((d) => (
        <g
          key={d}
          transform={'translate(0 ' + d + ') ' + projection}
          fill={'url(#' + id + 'edge)'}
          stroke={color}
          strokeOpacity={d === 14 ? 0.6 : 0.01}
        >
          {rect}
        </g>
      ))}
      <g transform={projection}>
        <g fill={'url(#' + id + 'face)'} stroke={color} strokeWidth="2">
          {rect}
        </g>
        {children}
      </g>
    </>
  );
}

function Guides() {
  return (
    <>
      <path
        stroke="#87cabc"
        strokeDasharray="2 5"
        d="M237 80l-216 160M637 100L421 260M406 9L190 169"
      />
      <path stroke="#ffcb99" strokeDasharray="3 6" d="M452 181l-216 160" />
      {[
        [70, 128],
        [510, 267],
        [102, 93],
        [571, 235],
        [71, 205],
        [529, 314],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ') scale(' + (i % 2 ? -1 : 1) + ' 1)'}>
          <path opacity=".35" stroke="#83c6c4" d="M-100 0H0Q15 0 30 6L130 46" />
          <circle r="2.5" fill="#a3ece2" />
        </g>
      ))}
    </>
  );
}

function Trails({ prefix }: { prefix: string }) {
  return transfers.map(([color], i) => {
    const y = 100 + 93 * i;
    const d = 'M210 ' + y + ' c90 0 82 -44 158 -44H449';
    const dot = ['281 85', '336 152', '299 261'][i];
    return (
      <g key={color} stroke={color}>
        <path d={d} strokeWidth="8" opacity=".1" />
        <path d={d} strokeWidth="2" opacity=".79" />
        <path d={d} strokeDasharray="1 8" strokeWidth="2" />
        <path d={'M389 ' + (y - 50) + 'l8 6 -8 6'} strokeWidth="2.5" />
        <g transform={'translate(' + dot + ')'}>
          <circle r="32" stroke="none" fill={'url(#' + prefix + i + 'glow)'} />
          <circle r="5" fill={color} stroke="white" />
        </g>
      </g>
    );
  });
}

export function EngineeringArt({ migrations }: { migrations: boolean }) {
  const prefix = useId();
  const materials = migrations ? transfers : stack;
  const slots = migrations ? [5, 4, 3, 2, 1, 0] : [2, 1, 0];
  return (
    <svg
      viewBox="0 0 660 350"
      className="engineering-preview-art"
      fill="none"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        {!migrations && <Glow id={prefix + 'shine'} color="#ffe4a5" />}
        <Glow id={prefix + 'mist'} color="#65c9bc" />
        {materials.map(([color, face, edge], i) => (
          <g key={i}>
            <linearGradient
              id={prefix + i + 'face'}
              x2={migrations ? 1 : [1, 0.85, 0.76][i]}
              y2={migrations ? 0.69 : i ? 1 : 0.8}
            >
              <Stops colors={face} />
            </linearGradient>
            <linearGradient id={prefix + i + 'edge'} x2="1" y2="0">
              <Stops colors={edge} />
            </linearGradient>
            {migrations && <Glow id={prefix + i + 'glow'} color={color} />}
          </g>
        ))}
      </defs>
      <g className="engineering-guides">
        <ellipse
          cx="324"
          cy="196"
          rx="346"
          ry="160"
          fill={'url(#' + prefix + 'mist)'}
          opacity=".22"
        />
        {migrations ? <Trails prefix={prefix} /> : <Guides />}
      </g>
      {slots.map((slot) => {
        const i = migrations ? Math.floor(slot / 2) : slot;
        const ghost = migrations && slot % 2 === 1;
        const x = migrations ? (ghost ? 528 : 132) : 437 - 108 * i;
        const y = migrations ? (ghost ? 56 : 100) + i * 93 : 89 + i * 80;
        const color = materials[i][0];
        const props = { id: prefix + i, color, square: migrations };
        return (
          <g key={slot} transform={'translate(' + x + ' ' + y + ')'}>
            <g data-slot={slot} opacity={ghost ? 0.36 : 1}>
              {!migrations &&
                i === 2 &&
                [12, 6].map((z) => (
                  <g key={z} transform={'translate(0 ' + z + ')'}>
                    <Plate {...props} />
                  </g>
                ))}
              <Plate {...props}>
                {migrations ? (
                  <>
                    <rect
                      x="8"
                      y="8"
                      width="110"
                      height="110"
                      rx="10"
                      stroke={color}
                      strokeWidth="1.5"
                      opacity=".75"
                    />
                    <path
                      d={migrationSteps[i].icon}
                      stroke={color}
                      strokeWidth="1.75"
                      transform="translate(27 27) scale(3)"
                    />
                  </>
                ) : (
                  screens[i]
                )}
              </Plate>
              {migrations ? (
                <path
                  stroke={color}
                  strokeWidth="2.5"
                  d="M-96 17l55 22M64 30l13-5M84 22l5-2M96 17l4-1"
                />
              ) : (
                <path
                  stroke={i ? '#9beddf' : '#ffb26c'}
                  strokeWidth="2"
                  d={i ? 'M-110 41l54 22M137 45l7-3M149 40l7-3M161 35l7-3' : 'M-98 46l65 26'}
                />
              )}
              {!migrations && i < 2 && (
                <g transform="translate(15 92)">
                  <circle r="32" fill={'url(#' + prefix + 'shine)'} />
                  <circle r="5" fill="#ffd695" stroke="white" />
                </g>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
