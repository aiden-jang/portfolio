import { batchingStory } from '../data/workBrowsing';
import type { EngineeringId } from '../ui/creative/storyRoutes';
import { NativeAdMap } from '../ui/NativeAdMap';
import { RequestPreview } from './projects/RequestPreview';

const ink = '#f6f2e9';
const muted = '#91a8c7';
const hot = '#ff865b';

function Newsletters() {
  return (
    <>
      <path d="M0 170H110" stroke={hot} strokeWidth="2" />
      {Array.from({ length: 35 }, (_, i) => {
        const angle = ((i - 17) * Math.PI) / 34;
        const x = 295 + Math.cos(angle) * 235;
        const y = 170 + Math.sin(angle) * 143;
        return (
          <g key={i}>
            <path
              d={`M110 170C209 170 ${x - 118} ${y} ${x} ${y}`}
              stroke="url(#signal-thread)"
              strokeWidth="1.3"
              opacity=".77"
            />
            <circle cx={x} cy={y} r="3.5" fill={ink} />
          </g>
        );
      })}
      <circle cx="110" cy="170" r="6" fill={hot} />
    </>
  );
}

// Four sends of 20,000 impressions. The same schedule can be sold three ways.
function Prices() {
  return (
    <>
      {['Flat fee', 'Per drop', 'CPM'].map((label, i) => (
        <g key={label} transform={`translate(0 ${86 + i * 86})`}>
          <text x="36" y="8">
            {label}
          </text>
          {[0, 1, 2, 3, 4].map((n) => (
            <path
              key={n}
              d={`M${191 + 93 * n} -36v72`}
              stroke={muted}
              opacity=".35"
              strokeDasharray="2 5"
            />
          ))}
          {i === 0 ? (
            <path d="M194 0H560" stroke={hot} strokeWidth="33" />
          ) : (
            [0, 1, 2, 3].map((n) => (
              <path
                key={n}
                d={`M${194 + 93 * n} 0h87`}
                stroke={ink}
                strokeWidth="33"
                strokeDasharray={i === 2 ? '2.3 2.1' : undefined}
                opacity={i === 2 ? 0.75 : 0.9}
              />
            ))
          )}
        </g>
      ))}
    </>
  );
}

function Upload() {
  return (
    <>
      <path d="M0 170H149C250 170 228 82 328 82H480" stroke={muted} strokeWidth="2" />
      <path d="M491 73l18 18m0-18-18 18" stroke={ink} strokeWidth="3" />
      <path
        className="diagram-draw"
        pathLength="1"
        d="M0 170H149C250 170 228 258 328 258H600"
        stroke={hot}
        strokeWidth="3"
      />
      <circle cx="149" cy="170" r="6" fill={ink} />
      <circle cx="500" cy="258" r="6" fill={ink} />
      <text x="324" y="62">
        Redirect
      </text>
      <text x="324" y="238">
        Retry
      </text>
    </>
  );
}

function Exports() {
  return (
    <>
      <path
        d="M0 95H130Q155 95 155 120V190Q155 215 180 215H420Q445 215 445 190V120Q445 95 470 95H600"
        stroke={muted}
        strokeWidth="2"
      />
      <path
        className="diagram-draw"
        pathLength="1"
        d="M155 123V190Q155 215 180 215H420Q445 215 445 190V123"
        stroke={hot}
        strokeWidth="3"
      />
      <text x="300" y="165" textAnchor="middle" style={{ fill: hot }}>
        Paused
      </text>
      {['09:00', '09:15', '09:30', '09:45'].map((label, i) => {
        const paused = i === 1 || i === 2;
        const x = 82 + i * 145;
        return (
          <g key={label}>
            <path d={`M${x} 49V263`} stroke={muted} opacity=".45" strokeDasharray="3 6" />
            <circle cx={x} cy={paused ? 215 : 95} r="7" fill={paused ? hot : ink} />
            <text x={x} y="294" textAnchor="middle">
              {label}
            </text>
          </g>
        );
      })}
    </>
  );
}

function Inventory() {
  return (
    <>
      <path
        d="M0 170H180C284 170 263 68 365 68H600M180 170C284 170 263 272 365 272H600"
        stroke={muted}
        strokeWidth="2"
      />
      <path d="M180 170H290" stroke={muted} strokeWidth="2" strokeDasharray="3 6" />
      <path className="diagram-draw" pathLength="1" d="M320 170H600" stroke={hot} strokeWidth="3" />
      <circle cx="180" cy="170" r="6" fill={ink} />
      <circle cx="320" cy="170" r="6" fill={hot} />
      <text x="32" y="147">
        Campaign
      </text>
      <text x="385" y="49">
        Inherited
      </text>
      <text x="385" y="151" style={{ fill: hot }}>
        Override
      </text>
      <text x="385" y="253">
        Inherited
      </text>
    </>
  );
}

function Migrations() {
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => {
        const from = 164 + i * 12,
          to = 32 + i * 12;
        return (
          <g key={i}>
            <path
              d={`M52 ${from}H138C${258 + i * 10} ${from} ${212 + i * 10} ${to} 462 ${to}H548`}
              stroke="url(#signal-thread)"
              strokeWidth="1.7"
            />
            <circle cx="52" cy={from} r="3.4" fill={muted} />
            <circle cx="548" cy={to} r="3.4" fill={hot} />
          </g>
        );
      })}
    </>
  );
}

function Selector() {
  return (
    <g className="selector-change">
      <path d="M0 93H600" stroke="#c0cbe0" strokeWidth="66" opacity=".045" />
      <path d="M0 160H600" stroke={hot} strokeWidth="66" opacity=".105" />
      <text x="32" y="103" style={{ fill: muted }}>
        − name: 'Save'
      </text>
      <text x="32" y="170" style={{ fill: '#ffab83' }}>
        + name: 'Save changes'
      </text>
      <text x="83" y="252">
        expect(saved).toBeVisible()
      </text>
    </g>
  );
}

function Placements() {
  return (
    <>
      <defs>
        <pattern
          id="ad-lines"
          width="7"
          height="7"
          patternTransform="rotate(38)"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0V7" stroke={hot} strokeWidth="4" />
        </pattern>
      </defs>
      {[46, 361].map((x, i) => (
        <g transform={`translate(${x} 0)`} key={x}>
          <text x="0" y="56" className="diagram-mast">
            Fieldnotes
          </text>
          <path d="M0 70H193" stroke={ink} strokeWidth="2" />
          <rect y={i ? 177 : 88} width="193" height="70" fill="url(#ad-lines)" stroke={hot} />
          <path
            d={`M0 ${i ? 93 : 182}h193m-193 14h183m-183 14h193m-193 14h155m-155 14h95M0 270h181m-181 14h193m-193 14h123`}
            stroke={muted}
            strokeWidth="4"
            opacity=".56"
          />
        </g>
      ))}
      <path
        className="diagram-draw"
        pathLength="1"
        d="M240 123C331 123 269 212 361 212"
        stroke={hot}
        strokeWidth="2"
      />
      <circle cx="240" cy="123" r="5" fill={hot} />
      <circle cx="361" cy="212" r="5" fill={hot} />
    </>
  );
}

function Hudson() {
  return (
    <svg className="hudson" viewBox="0 0 700 470" preserveAspectRatio="xMidYMid slice">
      <NativeAdMap newYork />
      <path d="M210 230H474" stroke={ink} strokeWidth="1.6" strokeDasharray="4 6" />
      <circle cx="210" cy="230" r="8" fill="#101929" stroke={ink} strokeWidth="2" />
      <circle
        cx="474"
        cy="230"
        r="21"
        fill={hot}
        fillOpacity=".15"
        stroke={hot}
        strokeWidth="1.5"
      />
      <circle cx="474" cy="230" r="8" fill={hot} />
      <text x="146" y="240">
        NJ
      </text>
      <text x="510" y="240">
        NY
      </text>
    </svg>
  );
}

const figures = {
  'monolith-django-rest-react-rewrite': Inventory,
  'sponsorships-audience-extension-blackout-periods': Newsletters,
  'sales-pricing': Prices,
  liveslides: Upload,
  cerberus: Exports,
  'publisher-account-migrations': Migrations,
  'agentic-ai-playwright-framework': Selector,
  'creative-mapping-v2': Placements,
};

export function EngineeringDiagram({ id }: { id: EngineeringId }) {
  if (id === batchingStory) return <RequestPreview />;
  if (id === 'google-ad-manager-native-integration') return <Hudson />;
  const Figure = figures[id];
  return (
    <svg viewBox="0 0 600 340" fill="none">
      <defs>
        <linearGradient id="signal-thread">
          <stop stopColor="#789cdd" />
          <stop offset=".55" stopColor="#ed846b" />
          <stop offset="1" stopColor="#ffbd90" />
        </linearGradient>
      </defs>
      <Figure />
    </svg>
  );
}
