import { useId } from 'react';

export function NativeAdMap({ newYork }: { newYork: boolean }) {
  const id = useId();
  const ref = (part: string) => '#' + id + '-' + part;
  const paint = (part: string) => 'url(' + ref(part) + ')';
  return (
    <svg
      className="geo-map"
      viewBox="0 0 700 470"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <path
          id={id + '-w'}
          d="M-30 -20H396L371 54L357 92L345 121L332 143L323 174L302 200L296 232L277 250L272 262L257 263L259 275L276 278L272 319L262 344L256 369L243 390L224 389L218 406L204 414L192 429L170 426L175 445L190 449L173 475L147 496H-30Z"
        />
        <path
          id={id + '-m'}
          d="M364 435L355 424L352 381L365 354L371 306L381 262L391 251L407 204L441 131L485 33L515 -20H682L657 61L622 107L592 143L558 198L534 237L520 284L531 297L503 340L479 359L452 346L438 381L415 395L395 422L381 425Z"
        />
        <path
          id={id + '-e'}
          d="M743 -20L675 103L657 132L605 185L595 219L603 240L631 243L629 256L581 244L566 279L562 326L549 372L526 390L495 391L467 407L451 427L432 469L429 495H743Z"
        />
        <clipPath id={id + '-city'}>
          <use href={ref('w')} />
          <use href={ref('m')} />
          <use href={ref('e')} />
        </clipPath>
        <pattern
          id={id + '-grid'}
          width="56"
          height="42"
          patternTransform="rotate(24)"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0H56V42H0Z" fill="none" stroke="#acc9ca" strokeWidth="2" opacity=".3" />
          <path
            d="M0 7H56M0 14H56M0 21H56M0 28H56M0 35H56M28 0V42"
            fill="none"
            stroke="#bdd6d6"
            strokeWidth=".85"
            opacity=".23"
          />
          <path
            d="M3 4H25M31 38H54M16 10H25M4 18H10M32 11H46M3 31H14"
            stroke="#92aeae"
            strokeWidth="2"
            opacity=".09"
          />
        </pattern>
        <pattern
          id={id + '-low'}
          width="47"
          height="66"
          patternTransform="rotate(61)"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0H47V66H0Z M0 9H47 M0 24H47M0 56H47M0 36H47M17 0V66M34 0V66M0 46H47"
            stroke="#b4c6c6"
            strokeWidth=".9"
            opacity=".24"
            fill="none"
          />
        </pattern>
        <pattern
          id={id + '-nj'}
          width="47"
          height="72"
          patternTransform="rotate(16)"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0H47V72H0Z" fill="none" stroke="#b2b7b9" strokeWidth="2" opacity=".23" />
          <path
            d="M0 9H47M0 18H47M0 27H47M0 36H47M0 45H47M0 54H47M0 63H47M12 0V72M31 0V72"
            fill="none"
            stroke="#babdc4"
            strokeWidth=".95"
            opacity=".18"
          />
        </pattern>
        <radialGradient id={id + '-sea'}>
          <stop stopColor="#12323a" />
          <stop offset="1" stopColor="#030e15" />
        </radialGradient>
      </defs>
      <path d="M0 0H700V470H0Z" fill={paint('sea')} />
      <g fill="none" stroke="#65d1c2" opacity=".13" strokeWidth="13">
        <use href={ref('w')} />
        <use href={ref('m')} />
        <use href={ref('e')} />
      </g>
      <g stroke="#85acaf" strokeWidth="1.4" fill="#272e32">
        <use href={ref('w')} />
        <use href={ref('m')} />
        <use href={ref('e')} />
      </g>
      <use href={newYork ? ref('m') : ref('w')} fill="#28423e" />
      <use href={ref('w')} fill={paint('nj')} />
      <use href={ref('m')} fill={paint('grid')} />
      <use href={ref('e')} fill={paint('low')} />
      <g clipPath={paint('city')}>
        <path d="M363 288L513 346L509 437L235 488ZM-10 300L149 393L148 510H-10Z" fill="#253339" />
        <path
          d="M363 288L513 346L509 437L235 488ZM-10 300L149 393L148 510H-10Z"
          fill={paint('low')}
        />
        <path
          d="M511 108L556 12L591 28L547 124ZM161 331L181 271L194 275L174 335ZM497 323L527 311L510 344Z"
          fill="#386052"
          opacity=".87"
        />
        <g fill="none" stroke="#c1e7d3" strokeWidth="1.5" opacity=".65">
          <path d="M519 -14L382 265L374 333L359 378L367 434M649 -25L503 252L457 313L425 329L403 375L372 433M553 -7L483 159L449 219L432 286L418 353L406 366L388 418L367 431M419 198L546 256M383 258L515 321M406 213L529 268M459 115L565 164M491 34L622 94M446 142L560 193" />
          <path
            d="M-14 393L105 330L132 309L205 131L237 101L270 -4M114 343L143 301L198 223L244 109L261 39L323 -10M187 445L260 208L300 142L364 14M66 500L190 279L215 265L257 267M-1 218L151 256L186 254L222 265L297 247M478 449L518 425L537 413L596 258L629 167L747 118M579 488L643 337L682 284L706 230"
            stroke="#c6b59a"
            opacity=".7"
          />
        </g>
      </g>
      <path
        d="M453 -16Q381 117 334 259T313 482"
        stroke="#abddcf"
        strokeWidth="1.2"
        fill="none"
        strokeDasharray="4 7"
        opacity=".5"
      />
      <g fill="none" stroke="#bcd9d5">
        <path
          d="M438 385L477 416L512 431M449 357L480 383L521 406L559 445M531 253L557 269L600 286M552 198L599 219"
          strokeWidth="2"
          opacity=".74"
        />
        <path d="M249 345L417 370M322 187L457 254" strokeDasharray="2 5" opacity=".45" />
      </g>
      <path
        d="M432 149l-12 -6m8 15l-14 -6m9 16l-14 -6m9 16l-14 -6m9 16l-13 -6m8 17l-12 -5m7 18l-14 -7m9 18l-16 -8m12 18l-15 -8m12 18l-17 -8M290 237l15 5m-31 41l13 4m-13 6l13 3m-14 12l18 4m-20 7l14 3m-23 27l11 2"
        stroke="#5d7774"
        strokeWidth="4"
        opacity=".85"
      />
      <text
        transform="translate(337,202) rotate(-69)"
        fill="#8faeae"
        fontFamily="Georgia, serif"
        fontSize="17"
        fontStyle="italic"
        letterSpacing=".15em"
        textAnchor="middle"
      >
        Hudson River
      </text>
    </svg>
  );
}
