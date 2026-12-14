import { bill, money, total, verdicts } from './demoData';

const meals = [
  ['Tacos', '/projects/wherever-tacos.jpg'],
  ['Pizza', '/projects/scenes/wherever-pizza.jpg'],
];

export function Restaurants({ choice }: { choice: number }) {
  return (
    <div className="pp-plates">
      {meals.map(([name, image], i) => (
        <div key={name} className={choice === i ? 'pp-chosen' : choice < 0 ? undefined : 'pp-lost'}>
          <img src={image} alt="" />
          <b>{name}</b>
          <small>{choice === i ? '2 votes · Winner' : '1 vote'}</small>
        </div>
      ))}
    </div>
  );
}

export function Receipt({ choice }: { choice: number }) {
  const { due, rest } = bill[choice];
  return (
    <div className="pp-ticket">
      <div className="pp-diner">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 9h18c-1 7-5 9-9 9s-8-2-9-9ZM7 20h10M5 6l2-2 1 2m3 0 1-3m4 3 2-2" />
        </svg>
        Dinner for two
      </div>
      <div>
        <span>Paid by Alex</span>
        <span>{money(total)}</span>
      </div>
      <div className="pp-detail">
        <span>Your share</span>
        <span>{due}</span>
      </div>
      <div>
        <span>Alex’s share</span>
        <span>{rest}</span>
      </div>
      <div className="pp-due">
        <span>You owe Alex</span>
        <strong>{due}</strong>
      </div>
    </div>
  );
}

export function Verdict({ choice }: { choice: number }) {
  const { label, again, face } = verdicts[choice];
  return (
    <div className="pp-verdict">
      <div className="pp-entry">
        <small>Dinner</small>
        <strong>Al pastor tacos</strong>
      </div>
      <svg
        viewBox="0 0 190 174"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <g stroke="#392f22" strokeWidth="4.4">
          <path d="M39 95Q14 96 9 69m145 33q25-5 27-30M74 154v11h-8m51-15v15h7" />
          <path
            fill="#e7d781"
            stroke="none"
            d="M94 15Q61 9 49 38C37 61 29 79 29 102Q23 157 99 157Q171 160 161 102Q153 61 138 35Q126 12 94 15Z"
          />
          <path d="M58 111h7m60 0h7" stroke="#cfb36d" strokeWidth="8" />
          <path d={face} />
        </g>
        {choice === 0 && (
          <path fill="#ba865c" d="M143 16C126 0 121 26 143 32C166 19 157 4 143 16" />
        )}
      </svg>
      <span className="pp-decision">{label}.</span>
      <small className="pp-verdict-text">{again}</small>
    </div>
  );
}
