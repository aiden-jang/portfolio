import { useEffect, useRef, useState, useLayoutEffect, useMemo, type CSSProperties } from 'react';
import { PhotoIcon, PhotoRatios } from '../ui/photo/PhotoControls';
import { paintCaption, paper, printLayout, type PrintDetails } from '../ui/photo/postcard';
import { studioCrop } from './photo';
import { clamp } from '../math';
import { StudioPrintActions } from './StudioPrint';
import { photoRatio, type PhotoShape } from './state';
import './studio-photo-review.css';

type Point = { x: number; y: number };
const center = { x: 0.5, y: 0.5 };

type Props = {
  image: { src: string; frame: Blob };
  shape: PhotoShape;
  name: string;
  print: PrintDetails;
  onShape: (shape: PhotoShape) => void;
  onRetake: () => void;
  onDone: () => void;
};

export function StudioPhotoReview({ image, shape, name, print, onShape, onRetake, onDone }: Props) {
  const guide = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; initial: Point }>();
  const [position, setPosition] = useState(center);
  const [border, setBorder] = useState(false);
  const [source, setSource] = useState<{ width: number; height: number }>();
  const sheet = useMemo(() => {
    if (!border || !source) return null;
    const crop = studioCrop(source.width, source.height, shape);
    return printLayout(crop.outputWidth, crop.outputHeight);
  }, [source, shape, border]);
  const sheetStyle = {
    '--sheet-ratio': sheet ? sheet.width / sheet.height : photoRatio(shape),
    '--side': sheet ? `${(100 * sheet.pad) / sheet.width}%` : '0%',
    '--top': sheet ? `${(100 * sheet.pad) / sheet.height}%` : '0%',
    '--bottom': sheet ? `${(100 * sheet.caption) / sheet.height}%` : '0%',
    backgroundColor: sheet ? paper : undefined,
  } as CSSProperties;

  useEffect(() => guide.current?.focus({ preventScroll: true }), []);

  return (
    <section className="studio-photo-review" aria-label="Review photograph">
      <header>
        <button type="button" onClick={onRetake}>
          <PhotoIcon name="back" />
          Retake
        </button>
        <h3>
          Drag <span>or use the arrow keys </span>to reframe
        </h3>
        <button type="button" onClick={onDone}>
          Done
        </button>
      </header>
      <div className="studio-photo-mat">
        <div className="studio-photo-sheet" style={sheetStyle}>
          <div
            className="studio-photo-crop"
            ref={guide}
            tabIndex={0}
            role="group"
            aria-label="Photo crop. Use arrows to reframe."
            onKeyDown={(event) => {
              const step = event.shiftKey ? 0.15 : 0.05;
              const delta = {
                ArrowLeft: [step, 0],
                ArrowRight: [-step, 0],
                ArrowUp: [0, step],
                ArrowDown: [0, -step],
              }[event.key];
              if (!delta) return;
              event.preventDefault();
              setPosition(({ x, y }) => ({
                x: clamp(x + delta[0], 0, 1),
                y: clamp(y + delta[1], 0, 1),
              }));
            }}
            onPointerDown={(event) => {
              if (event.button !== 0 || drag.current) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                initial: position,
              };
            }}
            onPointerMove={(event) => {
              const origin = drag.current;
              const img = event.currentTarget.querySelector('img');
              if (!origin || origin.id !== event.pointerId || !img?.naturalWidth) return;
              const { width, height } = event.currentTarget.getBoundingClientRect();
              const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
              const xRange = img.naturalWidth * scale - width;
              const yRange = img.naturalHeight * scale - height;
              setPosition({
                x:
                  xRange > 1
                    ? clamp(origin.initial.x - (event.clientX - origin.x) / xRange, 0, 1)
                    : origin.initial.x,
                y:
                  yRange > 1
                    ? clamp(origin.initial.y - (event.clientY - origin.y) / yRange, 0, 1)
                    : origin.initial.y,
              });
            }}
            onLostPointerCapture={() => {
              drag.current = undefined;
            }}
          >
            <img
              src={image.src}
              onLoad={({ currentTarget: img }) =>
                setSource({ width: img.naturalWidth, height: img.naturalHeight })
              }
              alt="Captured studio photograph"
              draggable={false}
              style={{ objectPosition: `${position.x * 100}% ${position.y * 100}%` }}
            />
          </div>
          {sheet && <PrintCaption layout={sheet} details={print} />}
        </div>
      </div>
      <footer>
        <div className="studio-review-edits">
          <PhotoRatios shape={shape} onShape={onShape} landscapeLabel="Wide 16:9" />
          <button type="button" onClick={() => setPosition(center)}>
            <PhotoIcon name="center" />
            Center
          </button>
        </div>
        <button
          className="studio-border"
          type="button"
          aria-pressed={border}
          onClick={() => setBorder(!border)}
        >
          Print border <span aria-hidden="true" />
        </button>
        <StudioPrintActions
          frame={image.frame}
          shape={shape}
          position={position}
          name={name}
          print={border ? print : undefined}
        />
      </footer>
    </section>
  );
}

function PrintCaption({
  layout,
  details,
}: {
  layout: ReturnType<typeof printLayout>;
  details: PrintDetails;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    paintCaption(ctx, layout, details);
    if (document.fonts.status === 'loaded') return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) paintCaption(ctx, layout, details);
    });
    return () => {
      active = false;
    };
  }, [layout, details]);
  return (
    <canvas
      className="studio-print-caption"
      ref={ref}
      role="img"
      aria-label={`${details.car}, ${details.view}, ${details.credit}`}
      width={layout.width}
      height={layout.caption}
    />
  );
}
