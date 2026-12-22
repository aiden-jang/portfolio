import { useEffect, useRef, type RefObject } from 'react';
import { lastScrollInput } from '../../hooks/scrollArrival';
import { easedProgress } from '../../hooks/useScrollStudy';
import { lerp } from '../../math';
import example from '../../data/iodineExample.json';
import './editor-arrival.css';

type Geometry = {
  top: number;
  width: number;
  rule: DOMRect;
  target: DOMRect;
  fontSize: number;
};

function paint(layer: HTMLElement, { top, width, rule, target, fontSize }: Geometry, t: number) {
  const height = innerHeight - top;
  const grow = easedProgress(t, 0.09, 0.22);
  const turn = easedProgress(t, 0.2, 0.29);
  const typed = 4 * easedProgress(t, 0.22, 0.335) + 7 * easedProgress(t, 0.335, 0.51);
  const pull = easedProgress(t, 0.59, 0.855);
  const enlarged = Math.min(width * 0.78, height * 1.75, 968);
  const left = (width - enlarged) / 2;
  const size = lerp(fontSize * (enlarged / target.width), fontSize, pull);
  const center = lerp(height / 2, target.top - top + target.height / 2, easedProgress(t, 0.6, 0.8));
  const caret = left + (Math.round(typed) / 11) * enlarged;
  const ruleY = lerp(rule.bottom - 1 - top, center + size * 0.44, grow);
  const style = layer.style;
  const length = (name: string, value: number) => style.setProperty(name, value + 'px');
  length('--token-size', size);
  length('--token-left', lerp(left, target.left, pull));
  length('--token-center', center);
  length('--edge-x', lerp(rule.left, caret, grow));
  length('--edge-y', ruleY);
  length('--edge-w', lerp(rule.width, Math.max(2, size * 0.035), grow));
  length('--edge-h', lerp(1, size * 0.88, turn));
  style.setProperty('--untyped', (1 - Math.round(typed) / 11) * 100 + '%');
  style.setProperty(
    '--rule',
    String(easedProgress(t, 0, 0.09) * (1 - easedProgress(t, 0.57, 0.68))),
  );
  style.setProperty(
    '--label',
    String(easedProgress(t, 0.24, 0.36) * (1 - easedProgress(t, 0.58, 0.68))),
  );
  style.setProperty(
    '--veil',
    String(easedProgress(t, 0.14, 0.33) * (1 - easedProgress(t, 0.715, 0.9))),
  );
  style.setProperty('--token', String(1 - easedProgress(t, 0.88, 0.94)));
}

export function EditorArrival({
  stage,
  onActive,
}: {
  stage: RefObject<HTMLElement>;
  onActive: (active: boolean) => void;
}) {
  const visual = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = visual.current;
    const article = stage.current;
    const expression = article?.querySelector<HTMLElement>('.undo-expression');
    const source = document.querySelector('#sec-experience .engineering-stories > :last-child');
    if (!article || !expression || !source || !layer) return;
    let nearby = false;
    let frame = 0;
    let idle = 0;
    let settling = 0;
    let passed = false;
    const stopSettling = () => {
      cancelAnimationFrame(settling);
      settling = 0;
      clearTimeout(idle);
      layer.style.removeProperty('opacity');
    };
    const clear = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      stopSettling();
      if (layer.hasAttribute('data-active')) onActive(false);
      layer.removeAttribute('data-active');
      article.style.removeProperty('--arriving-line');
    };
    const cancel = () => {
      if (!frame && !layer.hasAttribute('data-active')) return;
      passed = true;
      clear();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        nearby = entry.isIntersecting;
        if (!nearby) clear();
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(article);
    const update = () => {
      frame = 0;
      const top = layer.getBoundingClientRect().top;
      const t = (innerHeight - article.getBoundingClientRect().top) / (innerHeight - top);
      if (t <= 0 || t >= 0.94) {
        passed = t > 0;
        if (layer.hasAttribute('data-active')) clear();
        return;
      }
      // New input during the idle exit should release the overlay, never rewind the line.
      if (settling) return cancel();
      // Start at the story divider, never halfway through the edit on a deep link.
      if (passed || (!layer.hasAttribute('data-active') && t > 0.32)) return;
      if (
        article.dataset.sceneArrival ||
        article.closest('[inert]') ||
        article.contains(document.activeElement) ||
        document.activeElement
          ?.closest('.projects-opening, .experience-followup')
          ?.querySelector(':focus-visible')
      )
        return cancel();
      const target = expression.getBoundingClientRect();
      if (target.width <= 0) return cancel();
      const geometry = {
        top,
        width: layer.clientWidth || innerWidth,
        target,
        rule: source.getBoundingClientRect(),
        fontSize: parseFloat(getComputedStyle(expression).fontSize) || 16,
      };
      const show = (value: number) => {
        paint(layer, geometry, value);
        // Keep the landing line clear until the enlarged expression shares its position.
        const line = 1 - easedProgress(value, 0.31, 0.4) + easedProgress(value, 0.86, 0.94);
        article.style.setProperty('--arriving-line', String(line));
      };
      stopSettling();
      if (!layer.hasAttribute('data-active')) {
        onActive(true);
        layer.setAttribute('data-active', '');
      }
      show(t);
      // Let the page become readable again when a gesture ends halfway through the edit.
      idle = window.setTimeout(() => {
        const start = performance.now();
        const finish = target.top < innerHeight && t > 0.43;
        const settle = (now: number) => {
          const mix = easedProgress(now - start, 0, finish ? 410 : 160);
          if (mix === 1) return cancel();
          if (finish) show(lerp(t, 0.94, mix));
          else {
            layer.style.opacity = String(1 - mix);
            article.style.removeProperty('--arriving-line');
          }
          settling = requestAnimationFrame(settle);
        };
        settling = requestAnimationFrame(settle);
      }, 350);
    };
    const schedule = () => {
      if (
        nearby &&
        innerHeight >= 500 &&
        !frame &&
        (performance.now() - lastScrollInput() < 280 || layer.hasAttribute('data-active'))
      )
        frame = requestAnimationFrame(update);
    };
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener('scroll', schedule, { passive: true, signal });
    for (const event of ['focusin', 'keydown', 'pointerdown', 'resize', 'popstate', 'hashchange'])
      window.addEventListener(event, cancel, { signal });
    return () => {
      controller.abort();
      observer.disconnect();
      clear();
    };
  }, [stage, onActive]);

  return (
    <div className="editor-arrival" aria-hidden="true" ref={visual}>
      <small>{example.file}</small>
      <code>
        name<span>.trim()</span>
      </code>
    </div>
  );
}
