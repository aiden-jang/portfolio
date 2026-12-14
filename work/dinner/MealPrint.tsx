import { useRef, useState, type PointerEvent } from 'react';
import { WorthCharacter } from '../../src/ui/showcase/DinnerRating';
import { DinnerSeal, Icon } from './DinnerArt';
import { dishes, type Order } from './order';
import type { App } from './useDinnerRoute';

type Props = {
  app: App;
  order: Order;
  swap: () => void;
};
type Swipe = { id: number; x: number; y: number };

export function MealPrint({ app, order, swap }: Props) {
  const { dish, share, favorite } = order;
  const { alt, src, venue, cost, title } = dishes[dish];
  const [missing, setMissing] = useState(false);
  const swipe = useRef<Swipe | null>(null);
  const picking = app === 'wherever';
  const saving = app === 'worth';

  function start(e: PointerEvent<HTMLDivElement>) {
    if (!picking || e.button !== 0 || !e.isPrimary) return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    const x = e.clientX - gesture.x;
    if (Math.abs(x) < Math.max(5, Math.abs(e.clientY - gesture.y))) return;
    const el = e.currentTarget;
    el.classList.add('dragging');
    el.style.setProperty('--dx', Math.max(-105, Math.min(105, x * 0.74)) + 'px');
    el.style.setProperty('--angle', Math.max(-14, Math.min(14, x * 0.074)) + 'deg');
  }

  function finish(e: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    swipe.current = null;
    const el = e.currentTarget;
    el.classList.remove('dragging');
    el.style.removeProperty('--dx');
    el.style.removeProperty('--angle');
    const distance = Math.abs(e.clientX - gesture.x);
    if (
      picking &&
      e.type === 'pointerup' &&
      distance > 46 &&
      distance > Math.abs(e.clientY - gesture.y)
    )
      swap();
  }

  return (
    <div
      className="print mainprint"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
    >
      {missing ? (
        <div className="missing">{title} for two</div>
      ) : (
        <img
          className="photo"
          src={src}
          alt={alt}
          draggable={false}
          onError={() => setMissing(true)}
        />
      )}
      <div className="print-label">
        <h2 className="dish">
          Neighborhood <span>{venue}</span>
        </h2>
        {saving ? (
          share * 2 === cost ? (
            <div className="price equal">
              <b>${share}</b> each
            </div>
          ) : (
            <div className="price">
              Your share<b>${share}</b>
            </div>
          )
        ) : (
          <div className="price">
            For two<b>${cost}</b>
          </div>
        )}
      </div>
      {picking && <DinnerSeal pizza={dish === 'pizza'} />}
      {saving && (
        <>
          <div className="tape" />
          <WorthCharacter />
          {favorite && (
            <div className="stamp">
              <Icon name="heart" />
              Favorite
            </div>
          )}
        </>
      )}
    </div>
  );
}
