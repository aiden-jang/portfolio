import { fan } from './engineeringPaths';
import { Beacon, Field, Threads } from './SignalPaths';
import { Fragment, useId, useState, type KeyboardEvent } from 'react';
import './sponsorship-model.css';

const newsletters = ['Daybreak', 'Evening'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const initialBookings = [
  [true, true, true, true, false],
  [false, true, true, true, true],
];

function toggle(values: boolean[], index: number) {
  return values.map((value, i) => (i === index ? !value : value));
}

const destinations = Array.from({ length: 35 }, (_, i) => {
  const a = (i - 17) * 0.065;
  return { x: Math.round(362 + 244 * Math.cos(a)), y: Math.round(185 + 196 * Math.sin(a)) };
});
const paths = fan(35, (t, i) => {
  const { x, y } = destinations[i];
  return (
    'M92 185 C' +
    Math.round(290 + 108 * t) +
    ' ' +
    Math.round(185 + 36 * t) +
    ' ' +
    Math.round(x - 195) +
    ' ' +
    y +
    ' ' +
    x +
    ' ' +
    y
  );
});

function Reach({
  id,
  name,
  date,
  live,
}: {
  id: string;
  name: string;
  date: string;
  live: boolean;
}) {
  return (
    <div
      id={id}
      className="sch-reach"
      role="img"
      aria-label="One booking can reach up to 35 newsletters"
    >
      <Field name="booking">
        <Threads name="booking" paths={paths} tone={live ? 'ember' : 'ice'} trail={live} />
        <Beacon name="booking" x={92} y={185} size={112} tone={live ? 'ember' : 'ice'} />
        {destinations.map(({ x, y }, i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3.1" fill={live ? '#ffb78a' : '#95b6ed'} />
            {live && <circle cx={x} cy={y} r="14" fill="url(#booking-light-ember)" opacity=".72" />}
          </g>
        ))}
      </Field>
      <div className="sch-caption">
        <span>
          {name} <i /> {date}
        </span>
        <span>{live ? 'Sponsored by Vale Rail' : 'Field report'}</span>
      </div>
    </div>
  );
}

export function SponsorshipModel() {
  const previewId = useId();
  const [selected, setSelected] = useState(1);
  const [bookings, setBookings] = useState(initialBookings);
  const [blackouts, setBlackouts] = useState([false, false, false, true, false]);
  const issue = Math.floor(selected / days.length);
  const day = selected % days.length;
  const name = newsletters[issue];
  const date = days[day];
  const booked = bookings[issue][day];
  const blocked = blackouts[day];
  const live = booked && !blocked;
  const both = bookings.every((row) => row[day]);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
    const slots = event.currentTarget.querySelectorAll('button');
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -days.length,
      ArrowDown: days.length,
      Home: -day,
      End: days.length - 1 - day,
    };
    const offset = offsets[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    const next = (selected + offset + slots.length) % slots.length;
    setSelected(next);
    slots[next].focus();
  }

  return (
    <section className="sch-stage" aria-label="Vale Rail example schedule" data-live={live}>
      <Reach id={previewId} name={name} date={date} live={live} />
      <div className="sch-editor">
        <div
          className="sch-grid"
          role="group"
          aria-label="Preview a newsletter issue"
          onKeyDown={move}
        >
          <span />
          {days.map((d) => (
            <span key={d} className="sch-date">
              {d.slice(0, 3)}
            </span>
          ))}
          {newsletters.map((publication, i) => (
            <Fragment key={publication}>
              <span className="sch-row">{publication}</span>
              {days.map((weekday, j) => {
                const index = i * days.length + j;
                const state = blackouts[j] ? 'blocked' : bookings[i][j] ? 'booked' : 'open';
                const label = blackouts[j]
                  ? 'blackout, ' + (bookings[i][j] ? 'scheduled' : 'unscheduled')
                  : state;
                return (
                  <button
                    key={weekday}
                    className="sch-slot"
                    type="button"
                    data-state={state}
                    aria-controls={previewId}
                    aria-label={[publication, weekday, label].join(', ')}
                    aria-pressed={selected === index}
                    tabIndex={selected === index ? 0 : -1}
                    onClick={() => setSelected(index)}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
        <div className="sch-actions">
          <button
            type="button"
            className="sch-book"
            data-mode={booked ? 'remove' : 'add'}
            disabled={blocked}
            aria-label={(booked ? 'Remove ad from ' : 'Schedule ad in ') + name + ' on ' + date}
            aria-controls={previewId}
            onClick={() =>
              setBookings((rows) => rows.map((row, i) => (i === issue ? toggle(row, day) : row)))
            }
          >
            <span aria-hidden="true" />
            {booked ? 'Remove ad' : 'Schedule ad'}
          </button>
          <button
            type="button"
            className="sch-block"
            role="switch"
            aria-checked={blocked}
            aria-label={'Black out ' + date + ' for both newsletters'}
            aria-controls={previewId}
            onClick={() => setBlackouts((previous) => toggle(previous, day))}
          >
            Black out {date.slice(0, 3)}
          </button>
        </div>
        <div className="sch-status" role="status">
          {blocked
            ? 'Vale Rail is blocked in both newsletters.'
            : both
              ? 'Vale Rail runs in both newsletters.'
              : live
                ? 'Vale Rail runs only in ' + name + '.'
                : 'No ad scheduled for ' + name + ' on ' + date + '.'}
        </div>
      </div>
    </section>
  );
}
