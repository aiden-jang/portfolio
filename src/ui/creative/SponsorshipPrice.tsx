import './engineering-example.css';
import { fan } from '../engineeringPaths';
import { Beacon, Field, Threads } from '../SignalPaths';
import { useState } from 'react';

const drops = [20000, 20000, 20000, 20000];
const impressions = drops.reduce((total, n) => total + n, 0);
const format = new Intl.NumberFormat('en-US');
const models = [
  {
    name: 'Flat fee',
    total: 900,
    terms: 'One flat fee',
  },
  {
    name: 'Per drop',
    total: drops.length * 200,
    terms: `${drops.length} × $200`,
  },
  {
    name: 'CPM',
    total: (impressions / 1000) * 12,
    terms: `${format.format(impressions)} ÷ 1,000 × $12`,
  },
];

const pulses = fan(24, (t) => {
  const unit = (x: number) =>
    ' C' +
    (x + 53) +
    ' ' +
    (187 + t * 62) +
    ' ' +
    (x + 66 + t * 34) +
    ' ' +
    (30 + t * 114) +
    ' ' +
    (x + 87.5) +
    ' 157 S' +
    (x + 118) +
    ' ' +
    (168 + t * 101) +
    ' ' +
    (x + 175) +
    ' 187';
  return 'M0 187' + drops.map((_, i) => unit(i * 175)).join('');
});
export default function SponsorshipPrice() {
  const [price, choose] = useState(models[1]);
  return (
    <>
      <div className="fare">
        <output key={price.name} aria-label="Campaign price">
          ${format.format(price.total)}
        </output>
        <span>{price.terms}</span>
      </div>
      <div className="fare-track">
        <Field name="pricing" height={254}>
          <Threads name="pricing" paths={pulses} tone="ice" />
          {drops.map((_, i) => (
            <Beacon key={i} name="pricing" x={i * 175 + 87.5} y={157} size={68} />
          ))}
        </Field>
        <ol aria-label="Impressions per newsletter send">
          {drops.map((count, i) => (
            <li key={i}>
              <span>Send 0{i + 1}</span>
              {format.format(count)}
            </li>
          ))}
        </ol>
      </div>
      <div className="case-options" role="group" aria-label="Pricing model">
        {models.map((model) => (
          <button
            key={model.name}
            type="button"
            aria-pressed={model === price}
            onClick={() => choose(model)}
          >
            {model.name}
          </button>
        ))}
      </div>
      <div className="case-reading">
        <span>Example campaign</span>
        <span>{format.format(impressions)} impressions</span>
      </div>
    </>
  );
}
