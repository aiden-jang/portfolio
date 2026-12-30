import { useLayoutEffect, type CSSProperties } from 'react';
import { useGarageStudy } from '../garageStudy/state';
import { PhotoIcon, PhotoRatios, PhotoShutter } from '../ui/photo/PhotoControls';
import { StudioChapterPicker } from './StudioChapters';
import { StudioShortcuts } from './StudioShortcuts';
import {
  chapters,
  photoRatio,
  repaintStudio,
  useGarageStudio,
  type Chapter,
  type PhotoShape,
} from './state';
import './studio-photo-capture.css';

type Props = {
  car: string;
  chapter: Chapter;
  photo: PhotoShape;
  busy: boolean;
  waiting: boolean;
  notice: string;
  onCapture: () => Promise<void>;
  onDone: () => void;
  onExit: () => void;
};

export function StudioPhotoControls({
  car,
  chapter,
  photo,
  busy,
  waiting,
  notice,
  onCapture,
  onDone,
  onExit,
}: Props) {
  useLayoutEffect(() => {
    document
      .querySelector<HTMLButtonElement>('[aria-label="Photo controls"] button[aria-pressed="true"]')
      ?.focus({ preventScroll: true });
  }, []);
  function setShape(shape: PhotoShape) {
    useGarageStudio.setState({ photo: shape });
    repaintStudio();
  }

  function switchChapter(next: Chapter) {
    useGarageStudio.getState().select(next);
    useGarageStudy.setState({ playing: false });
    setShape(photo);
  }

  return (
    <section className="studio-capture" aria-label="Photo mode">
      <div
        className="studio-photo-guide"
        style={{ '--photo-ratio': photoRatio(photo) } as CSSProperties}
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
        <i />
      </div>
      <header className="studio-capture-header">
        <button type="button" aria-label="Back to portfolio" onClick={onExit}>
          <PhotoIcon name="back" />
          <span>
            <span className="studio-capture-long">Back to </span>portfolio
          </span>
        </button>
        <h2>{car}</h2>
        <div>
          <StudioShortcuts iconOnly />
          <button type="button" onClick={onDone}>
            Done
          </button>
        </div>
      </header>
      <footer className="studio-capture-footer">
        <p role="status">{busy ? 'Capturing…' : notice || 'Drag to frame your shot.'}</p>
        <div className="studio-capture-tools" role="group" aria-label="Photo controls">
          <label className="studio-capture-view">
            <PhotoIcon name="view" />
            <span aria-hidden="true">{chapters[chapter]}</span>
            <PhotoIcon name="down" />
            <StudioChapterPicker chapter={chapter} onSelect={switchChapter} disabled={busy} />
          </label>
          <PhotoShutter
            aria-label={busy ? 'Capturing…' : 'Capture'}
            disabled={busy || waiting}
            onClick={() => void onCapture()}
          />
          <PhotoRatios shape={photo} onShape={setShape} disabled={busy} />
        </div>
      </footer>
    </section>
  );
}
