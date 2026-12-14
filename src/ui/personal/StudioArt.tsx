import { bloomFlowers } from '../showcase/bloomFlowers';
import { outlines } from '../showcase/catDrawing';

const [anemone, gerbera, ranunculus] = bloomFlowers;
const flowers = [gerbera, anemone, ranunculus];

export function Garden({ choice }: { choice: number }) {
  return (
    <>
      <div className="pp-garden-head">
        Just for you, <em>Sarah.</em>
      </div>
      <div className="pp-stems">
        {flowers.map((flower, i) => (
          <img
            key={flower.name}
            alt=""
            className={choice === i ? 'pp-active-flower' : undefined}
            src={flower.image}
          />
        ))}
      </div>
      <div className="pp-sparkles" aria-hidden="true">
        ✦
      </div>
      <div className="pp-flower-name">{flowers[choice].name}</div>
    </>
  );
}

export function Doodle({ choice }: { choice: number }) {
  return (
    <div className="pp-paper">
      <div className="pp-draw">
        <svg
          viewBox="-4 -1 26 22"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          role="img"
          aria-label="A seated animal with pointed ears, whiskers and closed eyes"
        >
          {outlines.map((points, i) => (
            <polyline key={i} points={points.join(' ')} />
          ))}
        </svg>
      </div>
      <span>iguess</span>
      <span className="pp-stamp" aria-hidden="true">
        {choice === 1 ? '✓' : choice < 0 ? '?' : '×'}
      </span>
    </div>
  );
}

export function Room() {
  return (
    <>
      <img
        className="pp-room"
        src="/projects/scenes/mrrp-room-art-desktop.webp"
        alt="Bean sitting beside a box in her room at sunset"
      />
      <div className="pp-hearts" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 12 12" fill="#ffadc3" stroke="#713b45" strokeWidth=".65">
            <path d="M1 3h1V2h3v1h2V2h3v1h1v4h-1v1H9v1H8v1H7v1H5v-1H4V9H3V8H2V7H1Z" />
          </svg>
        ))}
      </div>
    </>
  );
}
