import './arrow.css';
import { Fragment, useId, useState, type KeyboardEvent } from 'react';
import { SponsorshipLandscape } from './SponsorshipLandscape';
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

function IssuePreview({
  name,
  date,
  live,
  id,
}: {
  name: string;
  date: string;
  live: boolean;
  id: string;
}) {
  return (
    <div className="sch-paper" id={id}>
      <div className="sch-mast">
        <svg
          aria-hidden="true"
          viewBox="0 0 50 38"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path
            fill="none"
            d="M1 26h48M5 31h40M13 36h24M25 1v7M12 4l4 7M4 12l6 5M0 20l7 1M38 4l-4 7M46 12l-6 5M50 20l-7 1"
          />
          <path d="M12 25a13 13 0 0 1 26 0Z" />
        </svg>
        <span>{name}</span>
        <small>{date}</small>
      </div>
      <div className="sch-print">
        <SponsorshipLandscape />
        <div className="sch-inset">
          <small>{live ? 'Vale Rail' : 'Field report'}</small>
          <span>
            {live ? (
              <>
                Take the
                <br />
                long way.
              </>
            ) : (
              <>
                Into the
                <br />
                valley.
              </>
            )}
          </span>
        </div>
      </div>
      <div className="sch-credit">
        <span>{live ? 'Sponsored by Vale Rail' : 'From the travel desk'}</span>
        <span>
          {live ? 'Explore routes' : 'Read the story'} <i aria-hidden="true" data-arrow="out" />
        </span>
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
      <div className="sch-editor">
        <div className="sch-label">
          <b>Choose an issue</b>
          <small>Sample week</small>
        </div>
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
        <div className="sch-legend" aria-hidden="true">
          <span>
            <i className="sch-sample" data-state="booked" />
            Scheduled
          </span>
          <span>
            <i className="sch-sample" data-state="blocked" />
            Blackout
          </span>
          <span>
            <i className="sch-sample" />
            Open
          </span>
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
      <IssuePreview id={previewId} name={name} date={date} live={live} />
    </section>
  );
}
