import { requestTraces } from './strand';

export function RequestPreview() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1500 960" preserveAspectRatio="none">
      <defs>
        <linearGradient id="gallery-light">
          <stop stopColor="#879bff" />
          <stop offset=".59" stopColor="#ff5b34" />
          <stop offset="1" stopColor="#ffdaa1" />
        </linearGradient>
        <radialGradient id="gallery-glow">
          <stop stopColor="#fffae1" />
          <stop offset=".08" stopColor="#ffb947" />
          <stop offset=".25" stopColor="#ff430f" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff350c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d={requestTraces()}
        fill="none"
        stroke="url(#gallery-light)"
        strokeWidth="2.4"
        opacity=".63"
      />
      <path d="M1155 480h345" stroke="#ff774e" strokeWidth="4" opacity=".75" />
      <circle cx="1155" cy="480" r="150" fill="url(#gallery-glow)" />
      <circle cx="1155" cy="480" r="12" fill="#fffada" />
    </svg>
  );
}
