import { useAppStore } from '../../store';
import { isFerrariCameraFocused } from '../../three/cameraViews';
import { Section } from './shared';

export function IntroSection() {
  const cameraFocus = useAppStore(isFerrariCameraFocused);
  return (
    <Section id="sec-intro" side="left" vertical="top">
      <div
        className="panel garage-intro pointer-events-auto"
        data-camera-focus={cameraFocus || undefined}
      >
        <h1>
          Aiden <span className="title-script">Jang</span>
        </h1>
      </div>
    </Section>
  );
}
import './intro.css';
