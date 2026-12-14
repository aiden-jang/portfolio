import { useEffect, useRef, useState } from 'react';
import { noteText, type StudioDraft } from './draft';
import { cardHeight, cardWidth, printPostcard } from './printPostcard';
import { useRoomPicture } from './useRoomPicture';

type Props = { draft: StudioDraft };

function CardPrint({ draft, retry }: Props & { retry: () => void }) {
  const card = useRef<HTMLCanvasElement>(null);
  const { canvas, failed } = useRoomPicture(draft);
  const note = noteText(draft);
  const [download, setDownload] = useState<string | null>(null);
  const [exportFailed, setExportFailed] = useState(false);

  useEffect(() => {
    if (!canvas) return;
    let active = true;
    let url: string | undefined;
    setDownload(null);
    setExportFailed(false);
    async function prepare(room: HTMLCanvasElement) {
      try {
        await document.fonts.ready;
        if (!active || !card.current) return;
        const png = await printPostcard(card.current, room, note);
        if (!active) return;
        url = URL.createObjectURL(png);
        setDownload(url);
      } catch {
        if (active) setExportFailed(true);
      }
    }
    void prepare(canvas);
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [canvas, note]);

  return (
    <>
      <div className="postcard">
        <canvas
          id="card"
          ref={card}
          width={cardWidth}
          height={cardHeight}
          role="img"
          aria-label={`Bean’s room with your drawing, flower and note. ${note}`}
        />
      </div>
      <div className="controls">
        {failed || exportFailed ? (
          <>
            <button className="action" onClick={retry}>
              Try again
            </button>
            <span className="caption" role="alert">
              Couldn’t prepare your postcard.
            </span>
          </>
        ) : (
          <>
            <a
              className="action"
              id="download"
              download="beans-room.png"
              href={download ?? undefined}
              aria-disabled={!download}
              aria-label="Save postcard as PNG"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v12m-6-6 6 6 6-6M4 15v5h16v-5" />
              </svg>
              Save postcard
            </a>
            <span className="caption" role="status">
              {download ? `PNG · ${cardWidth} × ${cardHeight} px` : 'Preparing postcard…'}
            </span>
          </>
        )}
      </div>
    </>
  );
}

export function Postcard({ draft }: Props) {
  const [attempt, setAttempt] = useState(0);
  return (
    <main>
      <div className="intro">
        <div className="eyebrow">Studio</div>
        <h1 tabIndex={-1}>
          Wish you <i>were here.</i>
        </h1>
        <p>Take your flower, drawing and a little bit of Bean home with you.</p>
      </div>
      <CardPrint key={attempt} draft={draft} retry={() => setAttempt((count) => count + 1)} />
    </main>
  );
}
