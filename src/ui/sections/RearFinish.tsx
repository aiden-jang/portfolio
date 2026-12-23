import { useEffect, useRef } from 'react';
import { followWheel } from '../../hooks/wheelFollow';
import { clamp } from '../../math';
import { easedProgress } from '../../hooks/useScrollStudy';
import { GarageNotes } from './GarageNotes';
import { ContactSection } from './Contact';
import { Section } from './shared';
import './about.css';
import './about-framing.css';
import { createFinishArt, formats, framePath, lastFrame } from './rear-finish-art';
import './rear-finish.css';

const paintFrom = 0.065;
const paintTo = 0.758;
const travel = 0.80375;

// Invert the eased sweep so a slider drag or single arrow key still means its literal percentage.
function scrubTime(progress: number) {
  const fraction = 0.5 - Math.sin(Math.asin(1 - 2 * progress) / 3);
  return paintFrom + fraction * (paintTo - paintFrom);
}

function FinishStill({ frame }: { frame: number }) {
  return (
    <picture className={frame === 0 ? 'rear-clay' : 'rear-paint'}>
      <source media={formats.short} srcSet={framePath('short', frame)} />
      <source media={formats.phone} srcSet={framePath('phone', frame)} />
      <img src={framePath('desktop', frame)} alt="" decoding="async" loading="lazy" />
    </picture>
  );
}

export function RearFinish() {
  const ending = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  function seek(value: number) {
    const input = slider.current!;
    input.valueAsNumber = value;
    input.dispatchEvent(new Event('input'));
  }

  useEffect(() => {
    const root = ending.current!;
    const lane = track.current!;
    const stage = root.querySelector<HTMLElement>('.rear-finish-stage')!;
    const artwork = createFinishArt(stage, schedule);
    const input = slider.current!;
    const contact = root.querySelector<HTMLElement>('#sec-contact')!;
    const emailLink = contact.querySelector<HTMLAnchorElement>('.contact-email-link')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const short = matchMedia(formats.short);
    const narrow = matchMedia(formats.phone);
    let next = 0;
    let manual = 0;
    let alive = true;
    let nearby = false;
    let lastTime = -1;
    let lastFixed = false;
    let span = 0;
    let lastProgress = -1;
    const follow = followWheel(schedule);

    function schedule() {
      if (alive && !next) next = requestAnimationFrame(render);
    }

    function measure() {
      span = Math.max(0, lane.offsetHeight - (lane.firstElementChild as HTMLElement).offsetHeight);
      schedule();
    }

    function render() {
      next = 0;
      const fixed = reduced.matches || !span;
      const distance = fixed ? 0 : -lane.getBoundingClientRect().top;
      const position = follow.read(distance, nearby && !fixed && distance > 0 && distance < span);
      const timeline = fixed
        ? Number(contact.getBoundingClientRect().top <= innerHeight * 0.55)
        : clamp(position / span, 0, 1);
      const contactEntered = timeline >= 0.773;
      const progress = fixed
        ? contactEntered
          ? 1
          : manual
        : easedProgress(timeline, paintFrom, paintTo);
      if (lastTime !== timeline || fixed !== lastFixed) {
        lastFixed = fixed;
        lastTime = timeline;
        const exit = easedProgress(timeline, 0.57, 0.7);
        const title = (1 - exit) * (0.64 + 0.36 * easedProgress(timeline, 0.025, 0.19));
        const email = easedProgress(timeline, 0.7, 0.84);
        const links = easedProgress(timeline, 0.81, 0.951);
        const handoff = easedProgress(timeline, 0.835, 0.974);
        lane.style.setProperty('--finish-title', String(title));
        lane.style.setProperty('--finish-lift', String(exit));
        lane.style.setProperty('--finish-exit', String(easedProgress(timeline, 0.66, 0.773)));
        stage.style.setProperty(
          '--finish-zoom',
          String(fixed ? 1 : 1 + 0.056 * easedProgress(timeline, 0.03, 0.51)),
        );
        stage.style.setProperty(
          '--finish-lamp',
          String(1 - 0.68 * easedProgress(timeline, 0.06, 0.34)),
        );
        contact.style.setProperty('--finish-email', String(email));
        contact.style.setProperty('--finish-links', String(links));
        contact.style.setProperty('--handoff', String(handoff));
        contact.toggleAttribute('data-show-email', email > 0);
        contact.toggleAttribute('data-show-links', links > 0);
        contact.toggleAttribute('data-show-footer', handoff > 0);
      }
      if (contactEntered !== root.hasAttribute('data-contact-entered')) {
        const focused = document.activeElement;
        root.toggleAttribute('data-contact-entered', contactEntered);
        lane.toggleAttribute('data-finish-ended', contactEntered);
        if (contactEntered && lane.contains(focused)) {
          emailLink.focus({ preventScroll: true });
        } else if (!contactEntered && contact.contains(focused)) {
          // A long reverse scroll can skip the entire study. Focusing the hidden
          // slider would trigger its keyboard reveal and pull the page back.
          if (!root.hasAttribute('data-before-worth-cut') && distance >= -0.5)
            input.focus({ preventScroll: true });
        }
      }

      if (progress !== lastProgress) {
        const value = Math.round(progress * 100);
        const text = String(value);
        lastProgress = progress;
        root.dataset.finish = String(progress);
        lane.style.setProperty('--finish-paint', String(progress));
        stage.style.setProperty('--finish-paint', String(progress));
        const label = value === 0 ? 'Clay' : value === 100 ? 'Paint' : value + '% paint';
        if (input.value !== text) input.value = text;
        if (input.getAttribute('aria-valuetext') !== label)
          input.setAttribute('aria-valuetext', label);
      }
      const size = short.matches ? 'short' : narrow.matches ? 'phone' : 'desktop';
      const visible = nearby && !fixed && artwork.draw(size, timeline, progress);
      root.toggleAttribute('data-frames-ready', Boolean(visible));
    }

    function scrub() {
      manual = input.valueAsNumber / 100;
      if (span && !reduced.matches) {
        const start = scrollY + lane.getBoundingClientRect().top;
        follow.read(span * scrubTime(manual), false);
        scrollTo({
          top: start + span * scrubTime(manual),
          behavior: 'instant',
        });
      }
      schedule();
    }

    function onScroll() {
      if (nearby) schedule();
    }

    function showFocusedStudy() {
      if (lane.contains(document.activeElement) && root.hasAttribute('data-before-worth-cut')) {
        lane.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }

    function showFocusedContact() {
      if (!contact.hasAttribute('data-show-email') && document.activeElement === emailLink) {
        contact.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        nearby = entries[entries.length - 1].isIntersecting;
        root.toggleAttribute('data-nearby', nearby);
        schedule();
      },
      { rootMargin: '700px 0px' },
    );
    observer.observe(root);
    const geometry = new ResizeObserver(measure);
    geometry.observe(lane);
    geometry.observe(lane.firstElementChild!);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', measure);
    reduced.addEventListener('change', schedule);
    input.addEventListener('input', scrub);
    lane.addEventListener('focusin', showFocusedStudy);
    contact.addEventListener('focusin', showFocusedContact);
    measure();
    return () => {
      alive = false;
      follow.dispose();
      artwork.dispose();
      observer.disconnect();
      root.removeAttribute('data-nearby');
      geometry.disconnect();
      cancelAnimationFrame(next);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', measure);
      reduced.removeEventListener('change', schedule);
      input.removeEventListener('input', scrub);
      lane.removeEventListener('focusin', showFocusedStudy);
      contact.removeEventListener('focusin', showFocusedContact);
    };
  }, []);

  return (
    <div ref={ending} className="rear-finish">
      <div className="rear-finish-layer" aria-hidden="true">
        <div className="rear-finish-stage">
          <div className="rear-finish-art">
            <FinishStill frame={0} />
            <div className="rear-lamplit">
              <FinishStill frame={0} />
            </div>
            <FinishStill frame={lastFrame} />
            <canvas />
          </div>
        </div>
      </div>
      <Section id="sec-about" side="left" vertical="top">
        <div className="about-copy pointer-events-auto">
          <figure
            id="f40-study"
            className="about-framing-study"
            aria-labelledby="finish-study-title"
          >
            <div
              className="scroll-film-track"
              ref={track}
              style={{
                height: `calc(var(--stage-height) + var(--scroll-travel) * ${travel})`,
              }}
            >
              <div className="scroll-film">
                <div className="film-heading">
                  <h3 id="finish-study-title">I built this garage for the cars I love.</h3>
                  <GarageNotes />
                </div>
                <div className="scroll-film-range">
                  <button type="button" aria-label="Set clay finish" onClick={() => seek(0)}>
                    Clay
                  </button>
                  <input
                    ref={slider}
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="0"
                    aria-label="Ferrari finish"
                    aria-valuetext="Clay"
                  />
                  <button type="button" aria-label="Set paint finish" onClick={() => seek(100)}>
                    Paint
                  </button>
                </div>
              </div>
            </div>
          </figure>
        </div>
      </Section>
      <ContactSection />
    </div>
  );
}
