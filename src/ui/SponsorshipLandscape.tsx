import { useId } from 'react';

export function SponsorshipLandscape() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 500 272"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id + '-sky'} x2="1" y2=".6">
          <stop stopColor="#fff6cc" />
          <stop offset=".36" stopColor="#ffd38d" />
          <stop offset=".9" stopColor="#ff9855" />
          <stop offset="1" stopColor="#ffcf90" />
        </linearGradient>
        <linearGradient id={id + '-hill'} x2="0" y2="1">
          <stop stopColor="#884d3f" />
          <stop offset="1" stopColor="#cb7050" />
        </linearGradient>
        <linearGradient id={id + '-valley'} x2=".5" y2="1">
          <stop stopColor="#325350" />
          <stop offset="1" stopColor="#161f29" />
        </linearGradient>
        <pattern
          id={id + '-arches'}
          width="60"
          height="130"
          patternUnits="userSpaceOnUse"
          x="4"
          y="178"
        >
          <path d="M0 0h60v130H46V38C46 6 8 6 8 38v92H0Z" fill="#281d26" />
          <path d="M0 0h60v130h-4V37C56 1 5 1 5 37v93H0Z" fill="#925143" />
          <path d="M0 0h60v3H0zM5 40V27C8 15 23 9 31 11Q7 15 5 40" fill="#ffac66" />
        </pattern>
        <g id={id + '-pine'}>
          <path
            fill="currentColor"
            d="m0-70 6 20-3-2 8 17-5-3 9 18-5-2 10 17-18-2v9h-5v-9l-16 1 10-16-6 3 10-21-5 3 7-17-3 3Z"
          />
        </g>
        <g id={id + '-pines'}>
          <use href={'#' + id + '-pine'} transform="scale(.67)" />
          <use href={'#' + id + '-pine'} transform="translate(15,-2)" />
          <use href={'#' + id + '-pine'} transform="translate(30,8) scale(.68)" />
          <use href={'#' + id + '-pine'} transform="translate(45,5) scale(.92)" />
          <use href={'#' + id + '-pine'} transform="translate(60,12) scale(.53)" />
        </g>
        <pattern
          id={id + '-car'}
          width="66"
          height="18"
          patternUnits="userSpaceOnUse"
          x="166"
          y="159"
        >
          <rect x="1" width="64" height="17" rx="3" fill="#b32915" />
          <rect x="1" y="3" width="64" height="7" fill="#ffbc56" />
          <path d="M5 7h5m3 0h5m3 0h5m3 0h5m3 0h5m3 0h5m3 0h5" stroke="#3c2532" strokeWidth="5" />
          <path d="M2 13h62" stroke="#ffd38b" strokeWidth="1.5" />
        </pattern>
      </defs>
      <path fill={'url(#' + id + '-sky)'} d="M0 0h500v272H0z" />
      <circle cx="362" cy="73" r="54" fill="#fffacd" />
      <path
        d="M232 38h145l-69-4-16-5-15 4-10-2-6 3Zm57 18h-62l14-2 9-2zm116-13h93l-16-2-9-5-5 2-6-5-14 6Z"
        fill="#fff6cf"
        opacity=".74"
      />
      <path
        d="m248 114 24-16 7 1 25-21 13 2 22-16 33 25 16-10 6 2 19-18 19 3 21-22 47 20v122H0v-59l46 4 77-11z"
        fill="#d77b50"
      />
      <path
        d="m256 109 47-31-8 15 10-5-5 8 39-32-9 18 9-5-14 21 16-8-12 18-42 6zm116-20 41-26-19 30 11-6-12 18z"
        fill="#ffe4ab"
      />
      <path
        d="m0 119 24 10 45 1 30 6 104-3 20-19 22-5 23-21 15 17 20 4 17 10 31-14 30 2 18-16 18-3 25-27 13-8 26 25 19-4v139H0Z"
        fill={'url(#' + id + '-hill)'}
      />
      <path
        d="m193 145 51-36 22-18-3 16-11 6 2 11zm154-14 58-41 12-2 34-30-12 23-14 8 9-2-19 13-11 18z"
        fill="#ffad68"
      />
      <path
        d="m0 133 40 2 54 12 48-8 46 4 20-5 41 6 47 3 23 8 31-10 45-13 45-14 16-29 44-26v144H0Z"
        fill="#673945"
      />
      <path d="m0 138 41-3 92 21 48 2 86 5 47 10 82-18 104-34v151H0Z" fill="#ef964f" />
      <path
        d="M320 167c-163 19 49 27-71 53-94 22 3 40 11 52h-94c-35-35-8-46 60-56 116-18-62-31 94-49Z"
        fill="#ffdd8e"
      />
      <path
        d="M0 140q62-8 177 41l89 20-176 36L0 204Zm500-47-55 35-26 11-15 20-92 26-46 36 234-5Z"
        fill="#424347"
      />
      <path d="m500 178-6 5-105 5-122 30-38 33 81 21h190Z" fill="#bd5f40" />
      <path d="M0 178h500v94H0Z" fill={'url(#' + id + '-arches)'} />
      <path d="M0 178H500" stroke="#321f23" strokeWidth="5" />
      <g className="sch-ad">
        <path d="M83 158h222c15 0 23 6 30 14l-2 3H79z" fill="#372626" />
        <path d="M299 159h8q15 0 24 12l-1 4h-30z" fill="#e04119" />
        <path d="m310 162 7-.5q6 2 9 6.5h-10z" fill="#221e1f" />
        <path d="M166 159h135v17H166z" fill={'url(#' + id + '-car)'} />
        <path d="M165 159H43v17h122z" fill={'url(#' + id + '-car)'} />
        <path d="M298 172h31" stroke="#ffdb84" strokeWidth="2" />
      </g>
      <path
        d="M0 148q55 13 103 48l38 32 26 44H0Zm500-13-28 7-29 38-77 25-65 67h199Z"
        fill={'url(#' + id + '-valley)'}
      />
      <g color="#294541">
        <use href={'#' + id + '-pines'} transform="translate(35,183) scale(.48)" />
        <use href={'#' + id + '-pines'} transform="translate(64,195) scale(.5)" />
        <use href={'#' + id + '-pines'} transform="translate(370,212) scale(.55)" />
        <use href={'#' + id + '-pines'} transform="translate(405,194) scale(.68)" />
        <use href={'#' + id + '-pines'} transform="translate(445,177) scale(.82)" />
      </g>
      <g color="#161f23">
        <use href={'#' + id + '-pines'} transform="translate(0,225) scale(1.28)" />
        <use href={'#' + id + '-pines'} transform="translate(84,245) scale(.82)" />
        <use href={'#' + id + '-pines'} transform="translate(322,276) scale(.9)" />
        <use href={'#' + id + '-pines'} transform="translate(369,265) scale(1.25)" />
        <use href={'#' + id + '-pines'} transform="translate(448,242) scale(1.7)" />
      </g>
      <path d="m0 194 137 60 27 18H0Zm500 2-158 69-16 7h174Z" fill="#121d20" />
      <path
        d="M246 68q7-1 12 4 4-8 14-11m-4 9q4 0 7 3 1-5 8-6"
        stroke="#471d14"
        strokeWidth="1.8"
        fill="none"
      />
    </svg>
  );
}
