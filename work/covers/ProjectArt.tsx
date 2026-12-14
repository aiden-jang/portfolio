import type { CSSProperties } from 'react';
import { outlines } from '../../src/ui/showcase/catDrawing';
import { gardenFlowers } from '../../src/ui/showcase/playable/gardenFlowers';
import evening from '../../studio-art/evening-garden.svg';
import type { CoverId } from './coverData';

type Props = {
  id: CoverId;
  active: boolean;
  choice: number;
  choose: (option: number) => void;
};

function Flower({ index }: { index: number }) {
  // Crop the bundled illustration to its blossom. The cover supplies its own stems.
  const html = gardenFlowers[index].art.replace(/viewBox="[^"]+"/, 'viewBox="-8 -18 96 96"');
  return <span className="blossom" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Cat({ thumbnail = false }: { thumbnail?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-5 -3 28 25"
      fill="none"
      className="cat"
      strokeWidth={thumbnail ? 0.65 : 0.31}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {outlines.map((points, index) => (
        <polyline
          key={index}
          pathLength="1"
          stroke={
            index === 2 || index === 3
              ? '#ffab94'
              : index >= 4 && index <= 7
                ? '#b8b7ff'
                : '#a2eac7'
          }
          points={points.join(' ')}
          style={{ animationDelay: index * 0.09 + 's' }}
        />
      ))}
    </svg>
  );
}

export function CoverThumbnail({ id }: { id: CoverId }) {
  switch (id) {
    case 'bloomnote':
      return <Flower index={1} />;
    case 'iguess':
      return <Cat thumbnail />;
    case 'mrrp':
      return <img alt="" src="/projects/bean-sit-center.png" />;
    case 'wherever':
      return (
        <img
          alt=""
          src="/projects/wherever-cover-192.webp"
          srcSet="/projects/wherever-cover-192.webp 192w,/projects/wherever-cover-384.webp 384w"
          sizes="(max-width: 640px) 56px,96px"
          loading="lazy"
        />
      );
    case 'owewell':
      return (
        <span className="billthumb">
          $24<span>.00</span>
        </span>
      );
    case 'worth':
      return <img alt="" src="/projects/worth-favorite-cover.webp" />;
    case 'platform':
      return <img alt="" src="/projects/platform-launcher-cover.webp" />;
  }
}

const motes = Array.from(
  { length: 42 },
  (_, i) =>
    ({
      top: 5 + ((i * 17 + i * i * 5) % 83) + '%',
      left: 3 + ((i * 37) % 93) + '%',
      '--w': (i % 5 === 0 ? 5 : 2 + (i % 2)) + 'px',
      animationDelay: -i * 0.72 + 's',
    }) as CSSProperties,
);

function Garden({ active, choice, choose }: Props) {
  return (
    <>
      <img src={evening} className="scenery" alt="" loading="lazy" />
      <svg className="stems" viewBox="0 0 800 540" preserveAspectRatio="none" aria-hidden="true">
        <path d="M194 261Q281 395 261 574" fill="none" stroke="#85afa5" strokeWidth="5" />
        <path
          d="M242 368Q201 371 194 335Q234 334 242 368 M252 406Q244 356 285 343Q293 379 252 406"
          fill="#85afa5"
        />
        <path d="M401 151Q387 324 417 577" fill="none" stroke="#96b35e" strokeWidth="6" />
        <path
          d="M397 301Q382 241 326 254Q335 306 397 301 M399 346Q402 296 447 286Q459 325 399 346 M403 423Q396 374 340 378Q340 416 403 423"
          fill="#93ab62"
        />
        <path d="M589 244Q529 414 544 558" fill="none" stroke="#7cb392" strokeWidth="5" />
        <path
          d="M563 330Q593 283 621 303Q609 334 563 330 M548 389Q559 341 517 333Q511 367 548 389"
          fill="#7cb392"
        />
      </svg>
      {gardenFlowers.map(({ name }, i) => (
        <button
          key={name}
          type="button"
          className={'stem ' + name.toLowerCase()}
          aria-label={active ? 'Close ' + name + ' note' : 'Open the ' + name + ' note'}
          onClick={() => choose(i)}
        >
          <Flower index={i} />
        </button>
      ))}
      {motes.map((style, i) => (
        <i key={i} className="mote" style={style} />
      ))}
      <div className="letter" aria-hidden={!active}>
        <small>{gardenFlowers[choice].name}</small>
        <p>{gardenFlowers[choice].phrase}</p>
      </div>
    </>
  );
}
export function ProjectArt(props: Props) {
  const { active, id, choice, choose } = props;
  switch (id) {
    case 'bloomnote':
      return <Garden {...props} />;
    case 'iguess':
      return (
        <>
          <Cat />
          <p className="guess">{active ? 'A cat!' : 'What am I?'}</p>
        </>
      );
    case 'mrrp':
      return (
        <>
          <img className="scenery" alt="" src="/projects/scenes/mrrp-room-art-desktop.webp" />
          <div className="sprite">
            <img className="still" alt="" src="/projects/bean-sit-center.png" />
            <img className="pet" alt="" src="/projects/bean-pet-center.png" />
            <i aria-hidden="true">♥</i>
          </div>
        </>
      );
    case 'wherever':
      return (
        <>
          {['Pizza', 'Tacos'].map((name, i) => (
            <button
              key={name}
              type="button"
              className="meal"
              aria-pressed={active && choice === i}
              onClick={() => choose(i)}
            >
              <img
                alt=""
                src={i ? '/projects/wherever-tacos.jpg' : '/projects/scenes/wherever-pizza.jpg'}
              />
              <span>{name}</span>
            </button>
          ))}
        </>
      );
    case 'owewell':
      return (
        <div className="receipt">
          <div className="top">
            <span>Dinner</span>
            <span>2 guests</span>
          </div>
          <strong>$48.00</strong>
          <div className="pieces">
            <div>
              You <b>$24.00</b>
            </div>
            <div>
              Alex <b>$24.00</b>
            </div>
          </div>
        </div>
      );
    case 'worth':
      return (
        <>
          <img className="mascot" alt="" src="/projects/worth-favorite-cover.webp" />
          <p className="item">Margherita pizza</p>
          <small className="fav" aria-hidden={!active}>
            ♥ &nbsp; Favorite
          </small>
        </>
      );
    case 'platform':
      return (
        <>
          <div className="session">
            <span className="person">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="24" cy="16" r="7" />
                <path d="M10 40a14 14 0 1 1 28 0" />
              </svg>
            </span>
            <span className="connector" />
            <div className="apps">
              <img alt="" src="/projects/platform-launcher-cover.webp" />
            </div>
          </div>
          <p className="signin">{active ? '4 apps signed in' : 'Signed out'}</p>
        </>
      );
  }
}
