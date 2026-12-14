const paths = {
  mail: 'M3 5h18v14H3ZM3 6l9 7 9-7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  arrows: 'M5 9a7.7 7.7 0 0 1 13.6-2L21 10m0-5v5h-5M19 15a7.7 7.7 0 0 1-13.6 2L3 14m0 5v-5h5',
  heart: 'M12 20 4 12a5.4 5.4 0 0 1 8-7 5.4 5.4 0 0 1 8 7Z',
  tick: 'm4 12 5 5L20 6',
  split: 'M12 3v4c0 6-7 3-7 10v3m-3-3 3 3 3-3M12 7c0 6 7 3 7 10v3m-3-3 3 3 3-3',
  back: 'M20 12H4m7 7-7-7 7-7',
  place: 'M12 22s8-7.3 8-13a8 8 0 1 0-16 0c0 5.7 8 13 8 13Zm0-16a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z',
  external: 'M5 19 19 5M6 5h13v13',
  drag: 'm8 7-5 5 5 5m8-10 5 5-5 5',
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Guests() {
  return (
    <div className="avatars">
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <path d="M15 14v3m10-3v3M11 22c2 10 16 10 18 0" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <path d="M12 17q3-5 6 0m4 0q3-5 6 0M12 23q8 11 16 0" />
      </svg>
    </div>
  );
}

// Twenty-four small scallops around the edge of the paper sticker.
const edge =
  'M' +
  Array.from({ length: 240 }, (_, i) => {
    const angle = (i * Math.PI) / 120;
    const radius = 58.25 + 1.5 * Math.cos(24 * angle);
    return [
      (60 + radius * Math.cos(angle)).toFixed(2),
      (60 + radius * Math.sin(angle)).toFixed(2),
    ].join(' ');
  }).join('L') +
  'Z';

export function DinnerSeal({ pizza }: { pizza: boolean }) {
  return (
    <div className="seal" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path id="top" d="M21 60a39 39 0 1 1 78 0" />
          <path id="btm" d="M13 60a47 47 0 0 0 94 0" />
        </defs>
        <path d={edge} className="ivory" />
        <circle cx="60" cy="60" r="52" stroke="currentColor" fill="none" strokeWidth="1.25" />
        <text>
          <textPath href="#top" startOffset="50%">
            DINNER
          </textPath>
        </text>
        <text>
          <textPath href="#btm" startOffset="50%">
            FOR TWO
          </textPath>
        </text>
        <circle cx="17" cy="60" r="2.2" />
        <circle cx="103" cy="60" r="2.2" />
        {pizza ? (
          <g className="dish-art" transform="translate(2 -1) rotate(-19 60 60)">
            <path d="M35 45q25-14 50 0L60 89Zm-3 1q-6-3-1-8 30-17 58 0 5 5-1 8Q60 31 32 46Z" />
            <path d="M41 45q3 9 9 4 6-3 6 2v7a2.5 2.5 0 0 0 5 0v-6q0-6 5-5t9-5" />
            <circle className="ink" cx="68.5" cy="55" r="4.4" />
            <circle className="ink" cx="56.8" cy="65" r="4.2" />
            <path d="m50 54 2 3m8 17 1 1m6-10 1-1" />
          </g>
        ) : (
          <g className="dish-art" transform="rotate(-15 60 60)">
            <path d="M28 74Q32 43 57 43t27 31ZM58 43q31 0 33 31h-7M32 59q-3-9 5-10 0-7 9-6 5-9 10-3 6-9 13 1 8-5 12 6 9 1 6 10M44 62h1m7-9h1m6 10h1m7-6h1m3 9h1" />
          </g>
        )}
      </svg>
    </div>
  );
}
