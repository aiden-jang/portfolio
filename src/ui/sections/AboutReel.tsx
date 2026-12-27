import { useEffect, useRef, useState } from 'react';
import { saveData } from '../../hooks/saveData';
import './about-reel.css';

const media = {
  desktop: {
    poster: '/projects/about-reel/reel-desktop.jpg',
    video: '/projects/about-reel/reel-desktop.mp4',
  },
  phone: {
    poster: '/projects/about-reel/reel-phone.jpg',
    video: '/projects/about-reel/reel-phone.mp4',
  },
};
const phoneViewport = '(max-width: 700px)';
const labels = {
  ready: 'Play reel',
  loading: 'Loading reel',
  playing: 'Pause reel',
  paused: 'Resume reel',
  ended: 'Replay reel',
  error: 'Retry reel',
};

export function AboutReel() {
  const [phase, setPhase] = useState<keyof typeof labels>('ready');
  const [format, setFormat] = useState<'desktop' | 'phone'>();
  const video = useRef<HTMLVideoElement>(null);
  const control = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const player = video.current!;
    const button = control.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const size = matchMedia(phoneViewport);
    let visible = false;
    let wantsPlayback = !reduced.matches && !saveData();
    let attempt = 0;
    let resumeTime = 0;
    let reloadSource = false;

    function setSource() {
      reloadSource = false;
      const format = size.matches ? 'phone' : 'desktop';
      player.src = media[format].video;
      setFormat(format);
    }

    function pause() {
      ++attempt;
      if (player.paused) return;
      player.pause();
      setPhase('paused');
    }

    async function play() {
      if (!wantsPlayback || !visible || document.hidden || !player.paused) return;
      const ticket = ++attempt;
      if (!player.src || player.error || reloadSource) {
        setSource();
        setPhase('loading');
      } else if (player.ended) {
        player.currentTime = 0;
      }
      try {
        await player.play();
        if (ticket === attempt) setPhase('playing');
      } catch (error) {
        if (ticket !== attempt) return;
        wantsPlayback = false;
        const blocked = error instanceof DOMException && error.name === 'NotAllowedError';
        if (blocked) setPhase('ready');
        else failed();
      }
    }

    function syncVisibility() {
      if (visible && !document.hidden) {
        void play();
      } else {
        if (reduced.matches) wantsPlayback = false;
        pause();
      }
    }
    function toggle() {
      if (!player.paused) {
        wantsPlayback = false;
        pause();
      } else {
        wantsPlayback = true;
        void play();
      }
    }
    function motionChanged() {
      player.loop = !reduced.matches;
      if (reduced.matches) {
        wantsPlayback = false;
        pause();
      } else if (!player.src && !saveData()) {
        wantsPlayback = true;
        syncVisibility();
      }
    }
    function switchFormat() {
      if (!player.src) return;
      if (player.readyState >= HTMLMediaElement.HAVE_METADATA) resumeTime = player.currentTime;
      pause();
      player.preload = 'metadata';
      setSource();
    }
    function restoreTime() {
      if (resumeTime > 0)
        player.currentTime = Math.min(resumeTime, Math.max(0, player.duration - 0.08));
      resumeTime = 0;
      syncVisibility();
    }
    function ended() {
      wantsPlayback = false;
      setPhase('ended');
    }
    function failed() {
      // play() may reject before the browser sets player.error. Retry from a fresh source.
      ++attempt;
      reloadSource = true;
      wantsPlayback = false;
      // WebKit can leave paused false after a media error.
      player.pause();
      setPhase('error');
    }

    player.loop = !reduced.matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio > 0;
        syncVisibility();
      },
      { threshold: Number.EPSILON },
    );
    observer.observe(player);
    button.addEventListener('click', toggle);
    size.addEventListener('change', switchFormat);
    reduced.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', syncVisibility);
    player.addEventListener('loadedmetadata', restoreTime);
    player.addEventListener('ended', ended);
    player.addEventListener('error', failed);
    return () => {
      ++attempt;
      observer.disconnect();
      button.removeEventListener('click', toggle);
      size.removeEventListener('change', switchFormat);
      reduced.removeEventListener('change', motionChanged);
      document.removeEventListener('visibilitychange', syncVisibility);
      player.removeEventListener('loadedmetadata', restoreTime);
      player.removeEventListener('ended', ended);
      player.removeEventListener('error', failed);
      player.pause();
    };
  }, []);

  return (
    <figure className="about-reel" aria-labelledby="about-reel-title" data-phase={phase}>
      <header className="sr-only">
        <h3 id="about-reel-title">Selected work in motion</h3>
      </header>
      <div className="about-reel-stage" data-format={format}>
        <video
          ref={video}
          aria-label="Selected work reel"
          preload="none"
          muted
          playsInline
          tabIndex={-1}
        />
        {(phase === 'ready' || phase === 'loading' || phase === 'error') && (
          <picture className="about-reel-poster" aria-hidden="true">
            <source media={phoneViewport} srcSet={media.phone.poster} />
            <img src={media.desktop.poster} alt="" loading="lazy" decoding="async" />
          </picture>
        )}
        <button
          ref={control}
          type="button"
          className="about-reel-play"
          aria-label={labels[phase]}
          title={labels[phase]}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {phase === 'playing' ? (
              <path d="M4.5 1.5v13m7-13v13" stroke="currentColor" strokeWidth="3" />
            ) : (
              <path d="m4 1 10 7-10 7z" fill="currentColor" />
            )}
          </svg>
        </button>
      </div>
    </figure>
  );
}
