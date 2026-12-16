import './engineering-example.css';
import { useState } from 'react';

const drops = [20000, 20000, 20000, 20000];
const impressions = drops.reduce((total, n) => total + n, 0);
const format = new Intl.NumberFormat('en-US');
const models = [
  {
    name: 'Flat fee',
    total: 900,
    terms: 'One flat fee',
    description:
      'One fee covers the campaign. Changing the pricing model leaves all four sends in place.',
  },
  {
    name: 'Per drop',
    total: drops.length * 200,
    terms: `${drops.length} × $200`,
    description: 'Each newsletter send costs $200. The schedule and targeting stay the same.',
  },
  {
    name: 'CPM',
    total: (impressions / 1000) * 12,
    terms: `${format.format(impressions)} ÷ 1,000 × $12`,
    description: 'The rate is $12 per thousand impressions. Only the reported price changes.',
  },
];

export default function SponsorshipPrice() {
  const [price, choose] = useState(models[1]);
  return (
    <>
      <div className="viz">
        <div className="fare">
          <output aria-label="Campaign price">${format.format(price.total)}</output>
          <span>{price.terms}</span>
        </div>
        <ol className="schedule" aria-label="Impressions per newsletter drop">
          {drops.map((count, i) => (
            <li key={i}>
              Drop {i + 1}
              <b>{format.format(count)}</b>
            </li>
          ))}
        </ol>
        <div className="legend">
          {drops.length} sends with {format.format(impressions)} total impressions
        </div>
      </div>
      <div className="readout">
        <strong>Same delivery, different price.</strong>
        <p>{price.description}</p>
        <div className="bar" role="group" aria-label="Pricing model">
          {models.map((model) => (
            <button
              type="button"
              key={model.name}
              aria-pressed={model === price}
              onClick={() => choose(model)}
            >
              {model.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
