import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../hooks/reducedMotion';

export function Bean() {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const [gaze, setGaze] = useState('center');
  const [pet, setPet] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pose = pet && !prefersReducedMotion() ? 'pet' : 'sit';
  return (
    <span className="bean-cameo" data-petting={pet || undefined}>
      <button
        type="button"
        aria-label="Pet Bean"
        onPointerMove={(e) => {
          if (prefersReducedMotion()) return;
          const r = e.currentTarget.getBoundingClientRect();
          setGaze(e.clientX < r.left + r.width / 2 ? 'left' : 'right');
        }}
        onPointerLeave={() => setGaze('center')}
        onClick={() => {
          clearTimeout(timer.current);
          setPet(true);
          timer.current = setTimeout(() => setPet(false), 1500);
        }}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        >
          <path d="M12 21 4.5 13.5C-2.8 6 6.8.1 12 6.3 17.2.1 26.8 6 19.5 13.5Z" />
        </svg>
        Pet Bean
        <img
          src={`/projects/bean-${pose}-${gaze}.png`}
          width="80"
          height="80"
          alt=""
          draggable={false}
        />
      </button>
      <span className="bean-response" role="status">
        {pet ? 'mrrp.' : ''}
      </span>
    </span>
  );
}
