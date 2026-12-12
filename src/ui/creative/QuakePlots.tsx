import { depthGap, kamchatkaExample as event } from '../../data/kamchatkaExample';
import { depthY, grid, reportPoints, type Step } from './quakeProjection';

const [us, eu] = reportPoints;
const descriptions = {
  receive: `Origin times off Kamchatka. USGS ${us.time} UTC, EMSC ${eu.time} UTC.`,
  match: `USGS places the epicenter ${event.difference.kilometres} km northeast of EMSC. USGS uses ${us.scale}, EMSC uses ${eu.scale}.`,
  retain: `USGS depth ${us.depthKm.toFixed(1)} km. EMSC depth ${eu.depthKm.toFixed(1)} km. A difference of ${depthGap} km.`,
};

function OriginTimes() {
  return (
    <>
      <defs>
        <clipPath id="quake-crop">
          <circle r="300" />
        </clipPath>
        <linearGradient id="quake-shade" x2="0" y2="1">
          <stop offset=".2" stopColor="#0a1824" stopOpacity="0" />
          <stop offset=".68" stopColor="#0a1824" stopOpacity=".84" />
        </linearGradient>
      </defs>
      <g clipPath="url(#quake-crop)">
        <image
          className="quake-map"
          href="/projects/kamchatka-globe.jpg"
          x="-535.5"
          y="-319.6"
          width="982.8"
          height="642.46"
        />
        <circle r="300" fill="url(#quake-shade)" />
      </g>
      <circle cx="-20" cy="-88" r="7" fill={eu.color} />
      <path stroke="#e6d4beaa" d="M-20 -74 V-18" />
      <text y="5">Kamchatka</text>
      {reportPoints.map(({ name, receive: { x, y }, color, time }) => (
        <g key={name}>
          <path
            d={`M${x * 0.56} -9 Q${x} -9 ${x} ${y}`}
            fill="none"
            stroke={color}
            strokeOpacity=".72"
            strokeWidth="2"
          />
          <text x={x} y="114" fill={color}>
            {name}
          </text>
          <text x={x} y="157" className="quake-time">
            {time}
          </text>
        </g>
      ))}
      <text y="225" className="quake-axis">
        UTC
      </text>
    </>
  );
}

function Epicentres() {
  return (
    <>
      <defs>
        <linearGradient id="quake-distance" x2="0" y2="1">
          <stop stopColor={us.color} />
          <stop offset="1" stopColor={eu.color} />
        </linearGradient>
      </defs>
      <g stroke="#99d9e52e" fill="none">
        {[75, 150, 225].map((r) => (
          <circle key={r} r={r} />
        ))}
        <path d="M0 -293 V293 M-293 0 H293" />
      </g>
      <text y="-265" className="quake-axis">
        N
      </text>
      <line
        x1={us.match.x}
        y1={us.match.y}
        x2={eu.match.x}
        y2={eu.match.y}
        stroke="url(#quake-distance)"
        strokeWidth="3"
      />
      <path d="M0 14 H54" stroke="#aeced7" />
      <text x="64" y="25" className="quake-value" textAnchor="start">
        {event.difference.kilometres} km
      </text>
      {reportPoints.map(({ name, match: { x, y }, color, magnitude, scale }, i) => {
        const sign = i === 0 ? -1 : 1;
        const tx = x + sign * 96,
          ty = y + sign * 25;
        return (
          <g key={name} textAnchor={i === 0 ? 'end' : 'start'}>
            <path
              d={`M${x} ${y} l${51 * sign} ${25 * sign} h${36 * sign}`}
              stroke={color}
              strokeOpacity=".75"
              strokeWidth="1.5"
              fill="none"
            />
            <text x={tx} y={ty + 6} fill={color} fontSize="28">
              {name}
            </text>
            <text x={tx} y={ty + 40} fill="#c0d0d7">
              M{magnitude.toFixed(1)} {scale}
            </text>
          </g>
        );
      })}
      <path d={`M-78 232 v10 m0 -5 h${grid.spacing} m0 -5 v10`} stroke="#c0d0d7" strokeWidth="2" />
      <text x="-5" y="244" className="quake-axis" textAnchor="start">
        {grid.kilometres} km
      </text>
    </>
  );
}

function DepthReadings() {
  const start = us.retain.y,
    end = eu.retain.y;
  return (
    <>
      <text y="-228" fill="#c0d0d7">
        Depth below the surface
      </text>
      {[0, 20, 40, 60, 80].map((km, i) => {
        const y = depthY(km);
        const width = [153, 204, 222, 201, 132][i];
        return (
          <g key={km}>
            <path
              d={`M${-width} ${y} H${width}`}
              stroke={i ? '#a3c6ce50' : '#b4dceb92'}
              strokeWidth="1.5"
            />
            <text x={-width - 9} y={y + 6} textAnchor="end" className="quake-axis">
              {km || '0 km'}
            </text>
          </g>
        );
      })}
      <path
        d={`M30 ${start} V${end} M44 ${start} H65 V${end} H44`}
        fill="none"
        stroke="#b3cfd7"
        strokeWidth="2"
      />
      <text x="76" y={(start + end) / 2 + 9} textAnchor="start" fontSize="26">
        {depthGap} km
      </text>
      {reportPoints.map(({ name, retain: { y }, color, depthKm }) => (
        <g key={name} textAnchor="end" fill={color}>
          <text x="-12" y={y - 31}>
            {name}
          </text>
          <text x="-12" y={y + 9} className="quake-value">
            {depthKm.toFixed(1)} km
          </text>
        </g>
      ))}
    </>
  );
}

export function QuakePlot({ step }: { step: Step }) {
  return (
    <svg
      className="quake-plot"
      role="img"
      aria-label={descriptions[step]}
      viewBox="-330 -330 660 660"
      textAnchor="middle"
      fill="#f0f4f1"
    >
      <defs>
        <pattern
          id={`grid-${step}`}
          x="-3"
          y="-3"
          width={grid.spacing}
          height={grid.spacing}
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 3 h6 M3 0 v6" stroke="#9fd5e358" />
        </pattern>
      </defs>
      <g className="quake-coordinates">
        <circle r="300" fill={`url(#grid-${step})`} />
        {step === 'receive' ? (
          <OriginTimes />
        ) : step === 'match' ? (
          <Epicentres />
        ) : (
          <DepthReadings />
        )}
        <circle r="300" stroke="#78acca66" fill="none" />
        <g fill="none" stroke="#9ab4ba94">
          <circle r="307" strokeDasharray="1.25 14.825" strokeWidth="5" />
          <circle r="310" strokeDasharray="2 160.316" strokeWidth="11" />
        </g>
      </g>
      {reportPoints.map(({ name, color, [step]: point }) => (
        <g className="quake-point" key={name} transform={`translate(${point.x} ${point.y})`}>
          <circle r="18" fill="none" stroke={color} strokeOpacity=".46" strokeWidth="1.5" />
          <circle r="9" fill={color} stroke="#11191e" strokeWidth="2.5" />
        </g>
      ))}
    </svg>
  );
}
