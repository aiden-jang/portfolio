import { useId } from 'react';
import './publisher-stack.css';

export function PublisherStack({ step }: { step: number }) {
  const id = useId();
  return (
    <svg
      className="rewrite-stack"
      data-step={step}
      aria-hidden="true"
      viewBox="0 0 360 350"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${id}-rim`} x2="1" y2=".18">
          <stop stopColor="#32858c" />
          <stop offset=".53" stopColor="#a9efe0" />
          <stop offset=".56" stopColor="#73bdc0" />
          <stop offset="1" stopColor="#275866" />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x2=".7" y2="1">
          <stop stopColor="#416269" />
          <stop offset=".5" stopColor="#1a434a" />
          <stop offset="1" stopColor="#56928b" />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x2=".93" y2=".55">
          <stop stopColor="#fff4d7" />
          <stop offset=".56" stopColor="#f9e1bc" />
          <stop offset="1" stopColor="#e9bb90" />
        </linearGradient>
        <linearGradient id={`${id}-teal`} x2="1" y2="1">
          <stop stopColor="#3a807d" />
          <stop offset=".5" stopColor="#0f393c" />
          <stop offset="1" stopColor="#205860" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x2=".93" y2=".8">
          <stop stopColor="#315769" />
          <stop offset=".5" stopColor="#183042" />
          <stop offset="1" stopColor="#326775" />
        </linearGradient>
        <radialGradient id={`${id}-ground`}>
          <stop stopColor="#46918c" stopOpacity=".4" />
          <stop offset="1" stopColor="#317373" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shine`}>
          <stop stopColor="#fdffef" />
          <stop offset=".12" stopColor="#fff8c3" />
          <stop offset=".19" stopColor="#f9c27e" stopOpacity=".73" />
          <stop offset="1" stopColor="#f9c27e" stopOpacity="0" />
        </radialGradient>

        <path
          id={`${id}-under`}
          d="M20 0 149 -51 316 7 316 13Q316 16 312 17L193 62Q188 64 183 62L24 8Q20 7 20 4Z"
        />
        <path
          id={`${id}-top`}
          d="M25 -5L144 -52Q149 -54 155 -52L312 4Q318 6 312 9L193 55Q188 57 183 55L25 1Q18 -2 25 -5Z"
        />
        <g id={`${id}-db`}>
          <use href={`#${id}-under`} fill={`url(#${id}-edge)`} stroke="#42818c" />
          <use href={`#${id}-top`} fill={`url(#${id}-blue)`} stroke={`url(#${id}-rim)`} />
        </g>
      </defs>

      <ellipse cx="170" cy="276" rx="174" ry="77" fill={`url(#${id}-ground)`} />
      <path
        className="rewrite-guides"
        stroke="#476a71"
        strokeWidth="1"
        strokeDasharray="3 6"
        d="M21 70V260M149 12V220M316 72V269M189 119V326"
      />
      <g className="rewrite-storage">
        <use href={`#${id}-db`} y="16" />
        <use href={`#${id}-db`} y="8" />
        <use href={`#${id}-db`} />
        <g transform="matrix(.75 .267 -.79 .305 146 -46)" stroke="#a9dcd7" strokeWidth="1.4">
          <rect width="204" height="142" rx="6" fill="#408594" fillOpacity=".15" />
          <path
            d="M0 26H204 M0 55H204 M0 84H204 M0 113H204 M37 0V142 M141 0V142"
            strokeOpacity=".48"
          />
          <path d="M0 55H204V84H0z" fill="#9bedda" fillOpacity=".24" stroke="#89dfd7" />
          <path
            strokeWidth="6"
            strokeLinecap="round"
            d="M15 13h7M50 13h35M153 13h26M50 41h66M50 98h48M50 127h66"
            opacity=".7"
          />
          <path d="M50 69h81M153 69h33" stroke="#d4f9df" strokeWidth="6" strokeLinecap="round" />
          <circle fill="#fcd599" stroke="none" cx="18" cy="69" r="5" />
        </g>
      </g>
      <g className="rewrite-service">
        <use href={`#${id}-under`} fill={`url(#${id}-edge)`} stroke="#5ca09d" />
        <use href={`#${id}-top`} fill={`url(#${id}-teal)`} stroke={`url(#${id}-rim)`} />
        <g
          transform="matrix(.75 .267 -.79 .305 146 -46)"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M38 14H30Q20 14 20 24V55Q20 70 7 70Q20 70 20 85V118Q20 128 30 128H38M166 14H174Q184 14 184 24V55Q184 70 197 70Q184 70 184 85V118Q184 128 174 128H166"
            stroke="#afeada"
            strokeWidth="5"
          />
          <path d="M53 38h31M53 70h46M53 103h21" stroke="#f0d8a2" strokeWidth="9" />
          <path d="M102 38h48M117 70h33M92 103h58" stroke="#85d6c4" strokeWidth="9" />
        </g>
      </g>
      <g className="rewrite-form">
        <use href={`#${id}-under`} fill="#a07859" stroke="#c39a6a" />
        <use href={`#${id}-top`} fill={`url(#${id}-paper)`} stroke="#ffe5bd" />
        <g transform="matrix(.75 .267 -.79 .305 146 -46)">
          <rect x="1" y="1" width="202" height="138" fill="#fffcf6" rx="6" />
          <path d="M1 9a8 8 0 0 1 8 -8h186a8 8 0 0 1 8 8v18H1Z" fill="#ca9467" />
          <g fill="#fff3db">
            <circle cx="14" cy="14" r="3" />
            <circle cx="25" cy="14" r="3" />
            <circle cx="36" cy="14" r="3" />
          </g>
          <rect x="18" y="42" width="66" height="78" rx="3" fill="#aaccc4" />
          <path
            d="M18 103 43 74 55 86 67 72 84 93V115Q84 120 79 120H23Q18 120 18 115Z"
            fill="#32706a"
          />
          <circle cx="62" cy="59" r="9" fill="#ffdb96" />
          <path strokeLinecap="round" strokeWidth="7" d="M105 48H177" stroke="#5d493a" />
          <path
            strokeLinecap="round"
            strokeWidth="5.5"
            d="M105 66H182M105 79H165"
            stroke="#d5b994"
          />
          <rect x="102" y="94" width="75" height="24" rx="3" fill="#165550" />
          <path
            strokeLinecap="round"
            strokeWidth="3"
            stroke="#dcf6dd"
            d="M119 106H160M154 100l6 6-6 6"
          />
        </g>
        <text
          transform="matrix(.75 .267 -.79 .305 146 -46)"
          x="102"
          y="92"
          textAnchor="middle"
          fontFamily="Geist"
          fontSize="34"
          fontWeight="700"
          fill="#6d4d36"
        >
          Line item
        </text>
      </g>
      <g className="rewrite-path" stroke="#f8c887" strokeDasharray="2 4">
        <path d="M188 127V222M188 222V317" />
      </g>
      <g className="rewrite-pulse">
        <circle cx="188" cy="127" r="28" fill={`url(#${id}-shine)`} />
        <circle cx="188" cy="127" r="4" fill="#ffefc7" />
      </g>
    </svg>
  );
}
