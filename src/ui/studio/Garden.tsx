import { useState } from 'react';
import { Icon } from '../showcase/playable/StudioIcon';
import { flowers, maxLength, type SceneProps } from './draft';

function makeLights() {
  let seed = 9;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 66 }, (_, i) => {
    const d = 1 + rand() ** 3 * 4;
    return (
      <i
        key={i}
        style={{
          left: rand() * 100 + '%',
          top: rand() * 79 + 11 + '%',
          width: d,
          height: d,
          opacity: rand() * 0.68 + 0.16,
          animationDelay: -rand() * 11 + 's',
        }}
      />
    );
  });
}
const lights = makeLights();

export function Garden({ draft, change, next }: SceneProps) {
  const [editing, setEditing] = useState(false);
  const example = flowers[draft.flower].phrase;
  return (
    <>
      <div id="valley" />
      <div id="lights" aria-hidden="true">
        {lights}
      </div>
      <main>
        <div className="intro">
          <div className="eyebrow">bloomnote</div>
          <h1>
            Plant a <i>note.</i>
          </h1>
          <p>
            Choose a flower and write a few words. Your note will travel with you to Bean’s room.
          </p>
        </div>
        <div className="garden" role="group" aria-label="Choose a flower">
          {flowers.map(({ name, src }, i) => (
            <button
              className="flower"
              key={name}
              data-flower={i}
              aria-pressed={draft.flower === i}
              onClick={() => change({ flower: i })}
            >
              <img src={src} draggable={false} alt="" />
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div className="controls">
          <label htmlFor="note" className="caption">
            Your note <Icon name="pencil" />
          </label>
          <textarea
            id="note"
            rows={2}
            maxLength={maxLength}
            spellCheck
            placeholder="Write a note…"
            value={draft.note || (!editing ? example : '')}
            onFocus={(e) => {
              if (!draft.note) e.target.select();
            }}
            onChange={(e) => {
              setEditing(true);
              change({ note: e.target.value });
            }}
            onBlur={() => {
              setEditing(false);
              if (!draft.note.trim()) change({ note: '' });
            }}
          />
          <button className="action" id="next" onClick={next}>
            Take it to the desk <Icon name="arrow" />
          </button>
        </div>
      </main>
    </>
  );
}
