import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { Icon } from '../showcase/playable/StudioIcon';
import { guessDrawing } from '../showcase/playable/guessDrawing';
import { keyboardTip, type Stroke, type XY } from '../showcase/playable/portrait';
import { colors, sheet, type SceneProps } from './draft';
import { draw } from './sketch';

type Drawing = Stroke[] | null;
type Pen = { id: number; line: Stroke };

export function Desk({ draft, change, next }: SceneProps) {
  const pad = useRef<HTMLCanvasElement>(null);
  const active = useRef<Pen | null>(null);
  const [tip, setTip] = useState<XY>([sheet.width / 2, sheet.height / 2]);
  const [lifted, setLifted] = useState(false);
  const [history, setHistory] = useState<Drawing[]>([]);
  const { strokes, ink } = draft;
  const guess = useMemo(
    () => (strokes ? guessDrawing(strokes) || 'Draw a shape…' : 'A cat?'),
    [strokes],
  );
  useLayoutEffect(() => {
    draw(pad.current!, strokes);
  }, [strokes]);

  function commit(drawing: Drawing) {
    setHistory((h) => [...h.slice(-63), strokes]);
    change({ strokes: drawing });
  }
  function undo() {
    if (active.current || !history.length) return;
    change({ strokes: history.at(-1)! });
    setHistory(history.slice(0, -1));
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const current = active.current;
    if (!current || current.id !== e.pointerId) return;
    const { offsetX, offsetY } = e.nativeEvent;
    const x = Math.round(
      Math.max(0, Math.min(sheet.width, (offsetX * sheet.width) / e.currentTarget.clientWidth)),
    );
    const y = Math.round(
      Math.max(0, Math.min(sheet.height, (offsetY * sheet.height) / e.currentTarget.clientHeight)),
    );
    const { points } = current.line;
    const last = points.at(-1);
    if (last && Math.hypot(x - last[0], y - last[1]) < 2) return;
    points.push([x, y]);
    draw(e.currentTarget, [...(strokes ?? []), current.line]);
  }
  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0 || active.current) return;
    e.preventDefault();
    active.current = { id: e.pointerId, line: { points: [], ink } };
    e.currentTarget.setPointerCapture(e.pointerId);
    move(e);
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    const current = active.current;
    if (!current || current.id !== e.pointerId) return;
    active.current = null;
    commit([...(strokes ?? []), current.line]);
  }

  function key(e: KeyboardEvent<HTMLCanvasElement>) {
    if (active.current) return;
    if (
      e.key === 'Backspace' ||
      e.key === 'Delete' ||
      ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z')
    ) {
      e.preventDefault();
      undo();
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) setLifted(!lifted);
      return;
    }
    const dest = keyboardTip(e.key, tip, e.shiftKey);
    if (!dest) return;
    e.preventDefault();
    dest[0] = Math.min(sheet.width - 4, dest[0]);
    if (!lifted) commit([...(strokes ?? []), { ink, points: [tip, dest] }]);
    setTip(dest);
  }

  return (
    <main>
      <div className="intro">
        <div className="eyebrow">iguess</div>
        <h1>
          Draw for <i>Bean.</i>
        </h1>
        <p>Draw anything on the paper. I’ll guess as you go, and Bean will hang it on her wall.</p>
      </div>
      <div className="desk">
        <div className="paper">
          <div className="tape" />
          <div className="surface">
            <canvas
              id="pad"
              ref={pad}
              {...sheet}
              tabIndex={0}
              aria-label="Draw on the paper"
              aria-describedby="draw-keys"
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={end}
              onLostPointerCapture={end}
              onKeyDown={key}
            />
            <i
              className={lifted ? 'tip lifted' : 'tip'}
              aria-hidden="true"
              style={{
                left: (tip[0] * 100) / sheet.width + '%',
                top: (tip[1] * 100) / sheet.height + '%',
                color: colors[ink].color,
              }}
            />
            <span id="draw-keys" className="sr-only">
              Draw with a finger, mouse or the arrow keys. Press Space to lift or lower the pencil.
              Backspace undoes a mark.
            </span>
            <span role="status" className="sr-only">
              {lifted ? 'Pencil lifted.' : 'Pencil on paper.'}
            </span>
          </div>
          <div className="tools">
            <div className="inks">
              {colors.map(({ name, color }, i) => (
                <button
                  key={name}
                  className="ink"
                  data-ink={i}
                  style={{ '--ink': color } as CSSProperties}
                  aria-pressed={ink === i}
                  aria-label={name + ' ink'}
                  onClick={() => change({ ink: i })}
                >
                  <Icon name="tick" />
                </button>
              ))}
            </div>
            <div className="edit">
              <button
                id="undo"
                disabled={!history.length}
                onClick={undo}
                aria-label="Undo stroke"
                title="Undo"
              >
                <Icon name="undo" />
              </button>
              <button
                id="clear"
                disabled={strokes?.length === 0}
                onClick={() => commit([])}
                aria-label="Clear drawing"
                title="Clear"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="pencil" />
      </div>
      <div className="controls">
        <div id="prediction">
          <span className="caption">My guess</span>
          <strong id="guess" aria-live="polite">
            {guess}
          </strong>
        </div>
        <button className="action" id="next" disabled={strokes?.length === 0} onClick={next}>
          Frame it for Bean <Icon name="arrow" />
        </button>
      </div>
    </main>
  );
}
