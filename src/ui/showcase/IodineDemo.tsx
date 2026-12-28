import { useEffect, useRef, useState } from 'react';
import recording from './media/iodine-demo.mp4?url';
import poster from './media/iodine-demo.webp?url';

const playIcon = (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="m7 4 9 6-9 6z" fill="currentColor" />
  </svg>
);

export function IodineDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const intention = useRef<boolean>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const update = () => {
      player.loop = !reduced.matches;
      if (visible && !document.hidden && (intention.current ?? !reduced.matches)) {
        void player.play().catch(() => {});
      } else {
        player.pause();
      }
    };
    const preferenceChanged = () => {
      intention.current = undefined;
      update();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.25;
        update();
      },
      { threshold: 0.25 },
    );
    const warm = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        if (!reduced.matches) player.preload = 'metadata';
        warm.disconnect();
      },
      { rootMargin: '260px 0px' },
    );
    warm.observe(player);
    observer.observe(player);
    reduced.addEventListener('change', preferenceChanged);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      warm.disconnect();
      reduced.removeEventListener('change', preferenceChanged);
      document.removeEventListener('visibilitychange', update);
      player.pause();
    };
  }, []);

  if (import.meta.env.SSR) {
    return (
      <div className="iodine-demo">
        <img src={poster} width={1440} height={684} alt="Iodine editor" />
        <a href={recording} aria-label="Play Iodine demo">
          {playIcon}
        </a>
      </div>
    );
  }
  return (
    <div className="iodine-demo">
      <video
        ref={video}
        src={recording}
        poster={poster}
        width={1440}
        height={684}
        preload="none"
        muted
        playsInline
        aria-label="Iodine screen recording"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          intention.current = false;
          setPlaying(false);
        }}
      />
      {!playing && (
        <button
          type="button"
          aria-label="Play Iodine demo"
          onClick={() => {
            const player = video.current;
            if (!player) return;
            intention.current = true;
            void player.play().catch(() => {});
          }}
        >
          {playIcon}
        </button>
      )}
    </div>
  );
}
