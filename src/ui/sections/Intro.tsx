import { useAppStore } from '../../store';
import { isFerrariCameraFocused } from '../../three/cameraViews';
import { ControlIcon } from '../ControlIcon';
import { Section } from './shared';

export function IntroSection() {
  const cameraFocus = useAppStore(isFerrariCameraFocused);
  return (
    <Section id="sec-intro" side="left" desktopVertical="top" mobileVertical="top">
      <div
        className="panel garage-intro pointer-events-auto"
        data-camera-focus={cameraFocus || undefined}
      >
        <h1>
          Aiden <span className="title-script">Jang</span>
        </h1>
        <p className="intro-role">
          <span>Full-stack engineer in New York.</span> I build ad platforms at Zeta Global and my
          own apps after hours.
        </p>
        <div className="intro-links">
          <a href="#sec-experience" className="intro-work-cue">
            Engineering work <ControlIcon name="arrow" />
          </a>
          <a href="#sec-work" aria-label="Projects — Featured work" className="intro-work-cue">
            Projects
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 4v16m-5-5 5 5 5-5" />
            </svg>
          </a>
        </div>
      </div>
    </Section>
  );
}
import './intro.css';
