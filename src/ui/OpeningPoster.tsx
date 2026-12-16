import { lowLight } from '../lighting';
import { phoneOpeningFrame } from '../three/phoneOpeningFrame';
import { AFTER_HOURS_POSTER, AfterHoursPosterSources } from './AfterHoursPosterSources';
import { useLayoutEffect, useRef, useState } from 'react';
import { CORVETTE_POSTER, StudioPosterSources, STUDIO_POSTER } from './StudioPosterSources';
import { DEFAULT_CAR_INDEX, F40_INDEX } from '../config';
import { useAppStore } from '../store';
import './opening-poster.css';

function openingPosterLighting() {
  const params = new URLSearchParams(location.search);
  const { carIndex, themeName: lighting } = useAppStore.getState();
  const hasPoster =
    carIndex === DEFAULT_CAR_INDEX || (carIndex === F40_INDEX && lighting === 'studio');
  return scrollY <= 1 &&
    (!location.hash || location.hash === '#sec-intro') &&
    hasPoster &&
    !params.has('garage') &&
    (params.get('paint') ?? 'original') === 'original'
    ? lighting
    : null;
}

function fitOpeningPoster(
  picture: HTMLPictureElement | null,
  photo: HTMLImageElement | null,
  corvette: boolean,
) {
  const mobile = innerWidth < 768;
  const frame = mobile ? phoneOpeningFrame(innerWidth, innerHeight) : { scale: 1, lift: 0 };
  let { scale, lift } = frame;
  if (corvette) {
    // Responsive Corvette stills already include the camera's phone view offset.
    scale = 1;
    lift = 0;
    if (mobile && photo?.naturalWidth && photo.naturalHeight) {
      const { naturalWidth, naturalHeight } = photo;
      const reference = phoneOpeningFrame(naturalWidth, naturalHeight);
      const cover = Math.max(innerWidth / naturalWidth, innerHeight / naturalHeight);
      scale = frame.scale / reference.scale;
      lift = frame.lift - reference.lift * cover * scale;
    }
  }
  picture?.style.setProperty('--opening-reframe', String(scale));
  picture?.style.setProperty('--opening-lift', -lift + 'px');
}

export function OpeningPoster() {
  const [lighting] = useState(openingPosterLighting);
  const [carIndex] = useState(() => useAppStore.getState().carIndex);
  const corvette = carIndex === DEFAULT_CAR_INDEX;
  const afterHours = lowLight(lighting);
  const poster = afterHours ? AFTER_HOURS_POSTER : corvette ? CORVETTE_POSTER : STUDIO_POSTER;
  const [phase, setPhase] = useState<'loading' | 'fading' | 'done'>('loading');
  const picture = useRef<HTMLPictureElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const finish = useRef<() => void>();

  useLayoutEffect(() => {
    if (!lighting) return;
    // WebKit can fetch the desktop fallback while React's img is still outside its picture.
    if (photo.current) photo.current.src = poster;
    const { body } = document;
    const { refs } = useAppStore.getState();
    let timer = 0;
    let frame = 0;
    let finished = false;
    body.dataset.openingMedia = '';
    refs.holdOpeningPose = true;
    const fit = () => fitOpeningPoster(picture.current, photo.current, corvette);
    const end = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      delete body.dataset.openingPoster;
      finish.current = undefined;
      refs.onOpeningFrame = null;
      refs.holdOpeningPose = false;
      setPhase('done');
    };
    finish.current = end;
    refs.onOpeningFrame = () => {
      refs.onOpeningFrame = null;
      if (!photo.current?.complete || !photo.current.naturalWidth) {
        end();
        return;
      }
      // The effects pass has rendered at the poster pose. Let the browser present
      // that frame before removing the still and releasing the opening orbit.
      frame = requestAnimationFrame(() => {
        if (afterHours || matchMedia('(prefers-reduced-motion: reduce)').matches) end();
        else {
          setPhase('fading');
          timer = window.setTimeout(end, corvette ? 170 : 210);
        }
      });
    };
    const onScroll = () => {
      const work = document.getElementById('sec-work');
      if (!picture.current) return;
      const away = !!work && work.getBoundingClientRect().top < innerHeight * 0.3;
      if (away && (!corvette || refs.carModel)) end();
      else {
        picture.current.hidden = away;
        picture.current.style.setProperty(
          '--opening-scroll',
          String(Math.max(0, 1 - scrollY / innerHeight)),
        );
      }
    };
    const unsubscribe = useAppStore.subscribe((state) => {
      if (
        state.sceneUnavailable ||
        state.carLoadError ||
        state.carIndex !== carIndex ||
        (state.themeName !== lighting && !(afterHours && lowLight(state.themeName))) ||
        state.activeBodyColor !== 'original' ||
        state.hasManualView
      )
        end();
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', fit);
    fit();
    onScroll();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', fit);
      delete body.dataset.openingMedia;
      delete body.dataset.openingPoster;
      refs.onOpeningFrame = null;
      refs.holdOpeningPose = false;
      finish.current = undefined;
    };
  }, [afterHours, carIndex, corvette, lighting, poster]);

  if (!lighting || phase === 'done') return null;

  return (
    <picture
      ref={picture}
      className="opening-poster studio-media"
      aria-hidden="true"
      data-corvette={corvette || undefined}
      data-after-hours={afterHours || undefined}
      data-fading={phase === 'fading' || undefined}
      onTransitionEnd={(event) => {
        if (phase === 'fading' && event.propertyName === 'opacity') finish.current?.();
      }}
    >
      {afterHours ? (
        <AfterHoursPosterSources />
      ) : (
        <StudioPosterSources opening corvette={corvette} />
      )}
      <img
        ref={photo}
        fetchPriority="high"
        width={1440}
        height={900}
        alt=""
        onLoad={() => {
          fitOpeningPoster(picture.current, photo.current, corvette);
          if (finish.current) document.body.dataset.openingPoster = '';
        }}
        onError={() => finish.current?.()}
      />
    </picture>
  );
}
