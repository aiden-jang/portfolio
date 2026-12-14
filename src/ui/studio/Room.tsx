import { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../showcase/playable/StudioIcon';
import { noteText, type SceneProps } from './draft';
import { useRoomPicture } from './useRoomPicture';
import { paintView } from './roomView';

const responses = [
  'Bean leans into your hand.',
  'There’s the purr.',
  'She’d like you to stay a little longer.',
];

function FlyingMouse({ canvas }: { canvas: HTMLCanvasElement }) {
  const toy = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    toy.current!.getContext('2d')!.drawImage(canvas, 855, 651, 68, 49, 0, 0, 70, 48);
  }, [canvas]);
  return <canvas aria-hidden="true" className="airmouse" ref={toy} width={70} height={48} />;
}

export function Room({ draft, change, next, edit }: SceneProps & { edit: () => void }) {
  const { canvas, failed } = useRoomPicture(draft);
  const scene = useRef<HTMLCanvasElement>(null);
  const [objects, setObjects] = useState<ReturnType<typeof paintView>>([]);
  const [reply, say] = useState('Pet Bean or tap the flower to read your note.');
  const [tosses, setTosses] = useState(0);
  useLayoutEffect(() => {
    if (!canvas) return;
    const target = scene.current!;
    const paint = () => setObjects(paintView(target, canvas));
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(target);
    return () => observer.disconnect();
  }, [canvas]);

  function pet() {
    change({ pets: draft.pets + 1 });
    say(responses[draft.pets % responses.length]);
  }
  function toss() {
    setTosses((count) => count + 1);
    say('Bean watches the mouse fly past her whiskers.');
  }
  function light() {
    change({ morning: !draft.morning });
    say(draft.morning ? 'The sun slips behind the rooftops.' : 'Morning light fills the room.');
  }
  const actions = {
    bean: { label: 'Pet Bean', onClick: pet },
    frame: { label: 'Edit framed drawing', onClick: edit },
    sill: { label: 'Read the note', onClick: () => say('“' + noteText(draft) + '”') },
    toy: { label: 'Toss the toy mouse', onClick: toss },
  };
  return (
    <main>
      <div className="intro">
        <div className="eyebrow">mrrp</div>
        <h1>
          Bean’s <i>room.</i>
        </h1>
      </div>
      <div className="room">
        <canvas
          id="scene"
          ref={scene}
          width={1440}
          height={812}
          aria-label="Bean sitting in her room with your framed drawing and flower"
        />
        {objects.map(({ id, style }) => (
          <button
            key={id}
            id={id}
            style={style}
            aria-label={actions[id].label}
            onClick={actions[id].onClick}
          >
            {id === 'bean' &&
              draft.pets > 0 &&
              [0, 1, 2].map((i) => (
                <span
                  key={draft.pets + '-' + i}
                  aria-hidden="true"
                  className="float"
                  style={{
                    left: 27 + i * 24 + '%',
                    top: 5 + i * 8 + '%',
                    animationDelay: i * 0.09 + 's',
                  }}
                >
                  ♥
                </span>
              ))}
            {id === 'toy' && tosses > 0 && canvas && <FlyingMouse key={tosses} canvas={canvas} />}
          </button>
        ))}
      </div>
      <div id="reply" role="status" className={reply.startsWith('“') ? 'reading' : undefined}>
        {failed ? 'Couldn’t load the room. Check your connection and reload.' : reply}
      </div>
      <div className="controls">
        <button id="mouse" onClick={toss}>
          <Icon name="mouse" /> Toss mouse
        </button>
        <button id="light" onClick={light}>
          <Icon name={draft.morning ? 'moon' : 'sun'} />
          <span>{draft.morning ? 'Evening' : 'Morning'}</span>
        </button>
        <button className="action" id="next" onClick={next}>
          Make a postcard <Icon name="arrow" />
        </button>
      </div>
    </main>
  );
}
