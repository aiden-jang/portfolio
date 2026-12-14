import type { CSSProperties } from 'react';
import { Icon } from './DinnerArt';
import { dishes, type Order } from './order';

type Props = {
  order: Order;
  stamped: boolean;
  change: (share: number) => void;
};

export function GuestCheck({ order, stamped, change }: Props) {
  const { cost, venue } = dishes[order.dish];
  const share = order.share;
  const alex = cost - share;
  return (
    <div className="receipt">
      <div className="row kicker">
        <span>Guest check</span>
        <span>2 guests</span>
      </div>
      <h2>
        Neighborhood
        <br />
        {venue}
      </h2>
      <div className="row item">
        <span>Dinner for two</span>
        <span>${cost.toFixed(2)}</span>
      </div>
      <div className="row total">
        <span>Total</span>
        <b>${cost.toFixed(2)}</b>
      </div>
      <div className="row people">
        <div>
          <span>Your share</span>
          <b>${share.toFixed(2)}</b>
        </div>
        <div>
          <span>Alex owes you</span>
          <b>${alex.toFixed(2)}</b>
        </div>
      </div>
      <div className="slider" style={{ '--split': (share / cost) * 100 + '%' } as CSSProperties}>
        <div className="track" />
        <div className="grab">
          <Icon name="drag" />
        </div>
        <input
          type="range"
          min={0}
          max={cost}
          step={1}
          value={share}
          aria-label="Your share in dollars"
          aria-valuetext={'You pay $' + share + '. Alex owes you $' + alex + '.'}
          disabled={stamped}
          onChange={(e) => change(e.currentTarget.valueAsNumber)}
        />
      </div>
      <div className="hint" style={{ visibility: stamped ? 'hidden' : undefined }}>
        Drag to adjust your share
      </div>
      <div className="barcode">
        <div />
        <span>Paid by you</span>
      </div>
      {stamped && (
        <div className="stamp">
          <Icon name="tick" />
          Split
        </div>
      )}
    </div>
  );
}
