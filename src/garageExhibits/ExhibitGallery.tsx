import { ControlIcon } from '../ui/ControlIcon';
import { WedgeStudy } from './RecordedStudies';
import { useEffect, useId, useRef, useState } from 'react';
import { openRearLouvers, selectExhibit } from './select';
import { exhibitNames, useGarageExhibit, type Exhibit } from './state';
import { repaintStudio, useGarageStudio } from '../garageStudio/state';
import { useGarageStudy } from '../garageStudy/state';
import { alignPorsches } from './mechanical';
import { useAppStore } from '../store';
import './exhibit-gallery.css';
import { startStudioTour } from '../garageStudio/studioTour';

const featured = [
  {
    name: 'F40 rear louvers',
    image: '/showroom/exhibits/louvers.webp',
    description: 'Drag across the slats to see the engine underneath.',
    open: openRearLouvers,
  },
  {
    name: 'Miata pop-up headlights',
    image: '/showroom/exhibits/miata.webp',
    description: 'Raise the lamps and watch the light hit the floor.',
    open: () => {
      selectExhibit('lamps');
      useAppStore.setState({ headlightsRaised: true });
      repaintStudio();
    },
  },
  {
    name: 'Porsche Lineup',
    image: '/showroom/exhibits/porsche.webp',
    description: 'Compare silhouettes with the front axles aligned.',
    open: () => {
      selectExhibit('porsche');
      alignPorsches(true);
    },
  },
];

export function ExhibitGallery({ onChoose }: { onChoose?: () => void }) {
  const titleId = useId();
  const [wedge, setWedge] = useState(false);
  const study = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDialogElement>(null);
  const blackout = useGarageStudio((state) => state.chapter === 'light');
  const current = useGarageExhibit((s) => s.exhibit);
  useEffect(() => {
    if (wedge) study.current?.scrollIntoView({ block: 'nearest' });
  }, [wedge]);

  const choose = (open: () => void) => {
    gallery.current?.close();
    onChoose?.();
    open();
  };
  const option = (id: Exhibit) => (
    <button
      key={id}
      type="button"
      aria-pressed={id === current && !blackout}
      onClick={() => choose(() => selectExhibit(id))}
    >
      {id === 'free' ? 'Free orbit' : exhibitNames[id]}
    </button>
  );

  return (
    <>
      <button
        type="button"
        className="studio-gallery-trigger"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setWedge(false);
          gallery.current?.showModal();
          gallery.current?.scrollTo(0, 0);
        }}
      >
        Studio exhibits <ControlIcon name="chevron" />
      </button>
      <dialog ref={gallery} className="studio-gallery" aria-labelledby={titleId}>
        <header>
          <h2 id={titleId}>Studio exhibits</h2>
          <button
            type="button"
            className="studio-gallery-close"
            onClick={() => gallery.current?.close()}
          >
            Close <span aria-hidden="true">×</span>
          </button>
          <button
            className="studio-gallery-tour"
            type="button"
            onClick={() => choose(startStudioTour)}
          >
            Four-stop tour <span aria-hidden="true">→</span>
          </button>
        </header>
        <div className="studio-gallery-shots">
          {featured.map((shot) => (
            <button key={shot.image} type="button" onClick={() => choose(shot.open)}>
              <img src={shot.image} loading="lazy" alt="" width="640" height="360" />
              <span>
                <strong>
                  {shot.name} <span aria-hidden="true">→</span>
                </strong>
                <small>{shot.description}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="studio-gallery-all" aria-label="All exhibits" role="group">
          <section>
            <h3>Look closer</h3>
            <div>
              {option('cockpit')}
              {option('brakes')}
              {option('wear')}
              {option('wings')}
              {option('lamps')}
            </div>
          </section>
          <section>
            <h3>Compare</h3>
            <div>
              <button type="button" aria-expanded={wedge} onClick={() => setWedge(!wedge)}>
                Wedge profiles
              </button>
              {option('porsche')}
            </div>
          </section>
          <section>
            <h3>Lighting and camera</h3>
            <div>
              <button
                type="button"
                aria-pressed={blackout && current === 'free'}
                onClick={() =>
                  choose(() => {
                    useGarageStudio.getState().select('light');
                    useGarageStudio.setState({ proposed: true });
                    useGarageStudy.setState({ look: 'blackout' });
                    repaintStudio();
                  })
                }
              >
                Blackout
              </button>
              {option('clarity')}
              {option('free')}
            </div>
          </section>
        </div>
        {wedge && (
          <div ref={study} className="studio-gallery-study">
            <WedgeStudy />
          </div>
        )}
      </dialog>
    </>
  );
}
