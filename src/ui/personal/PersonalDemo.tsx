import { useState } from 'react';
import type { PersonalId } from '../personalRoutes';
import { Garden, Doodle, Room } from './StudioArt';
import { Receipt, Restaurants, Verdict } from './DinnerArt';
import { AccountMap } from './AccountMap';
import { apps, bill, verdicts } from './demoData';
import './art.css';

type Question = {
  prompt: string;
  hint: string;
  options: readonly string[];
  initial?: string;
  feedback: (choice: number) => string;
};

const questions: Record<PersonalId, Question> = {
  bloomnote: {
    prompt: 'Pick a note for Sarah',
    hint: 'See which flower each line brings to life.',
    options: [
      '“I love how you laugh at your own jokes.”',
      '“I still look for you in every crowd.”',
      '“You always save me the window seat.”',
    ],
    feedback: (i) =>
      [
        'A gerbera for the joy in her laugh.',
        'An anemone for the feeling of waiting to see her.',
        'A ranunculus for the little ways she cares.',
      ][i],
  },
  iguess: {
    prompt: 'What’s the sketch?',
    hint: 'Sample round · The AI guessed “fox.”',
    options: ['Rabbit', 'Cat', 'Owl'],
    initial: 'You and the AI are tied at 0.',
    feedback: (i) =>
      i === 1 ? 'It’s a cat. You win this round, 1–0.' : 'Try again. Those whiskers are a clue.',
  },
  mrrp: {
    prompt: 'How’s your day?',
    hint: 'Choose a check-in to see how Bean responds.',
    options: ['Good', 'Quiet', 'Rough'],
    feedback: (i) =>
      [
        'Three hearts from Bean.',
        'Bean settles in for a quiet evening.',
        'Bean scoots closer to keep you company.',
      ][i],
  },
  wherever: {
    prompt: 'What’s for dinner?',
    hint: 'Two friends have voted. You break the tie.',
    options: ['Vote tacos', 'Vote pizza'],
    initial: 'One vote each. It’s your call.',
    feedback: (i) =>
      i === 0 ? 'Tacos win with two of three votes.' : 'Pizza wins with two of three votes.',
  },
  owewell: {
    prompt: 'Split a $48.01 dinner',
    hint: 'Alex picked up the check. How many shares are yours?',
    options: bill.map(({ label }) => label),
    feedback: (i) => 'Pay Alex ' + bill[i].due + ' to settle up.',
  },
  worth: {
    prompt: 'How was the slice?',
    hint: 'Pick a verdict for your dinner collection.',
    options: verdicts.map(({ label }) => label),
    feedback: (i) => verdicts[i].feedback,
  },
  platform: {
    prompt: 'Switch apps as Alex',
    hint: 'Choose an app and a sample session state.',
    options: apps,
    feedback: (i) => 'Alex is signed in to ' + apps[i] + '.',
  },
};

const sessions = ['Valid', 'Expired', 'Unavailable'] as const;

const illustrations = {
  bloomnote: Garden,
  iguess: Doodle,
  mrrp: Room,
  wherever: Restaurants,
  owewell: Receipt,
  worth: Verdict,
  platform: AccountMap,
};

export function PersonalDemo({ id }: { id: PersonalId }) {
  const { prompt, hint, options, feedback, initial } = questions[id];
  const [choice, choose] = useState(initial ? -1 : 0);
  const [session, setSession] = useState<(typeof sessions)[number]>('Valid');
  const Art = illustrations[id];
  function result() {
    if (id === 'platform') {
      if (session === 'Expired')
        return 'The session expired. Sign in again to use ' + apps[choice] + '.';
      if (session === 'Unavailable')
        return 'Accounts is unavailable. We can’t verify the session for ' + apps[choice] + ' yet.';
    }
    return choice < 0 ? initial : feedback(choice);
  }
  return (
    <section id="demo" className="pp-demo" aria-labelledby="demo-prompt">
      <div>
        <h2 id="demo-prompt">{prompt}</h2>
        <p className="pp-hint">{hint}</p>
        <div className={id === 'bloomnote' || id === 'platform' ? 'pp-choices' : 'pp-pills'}>
          {options.map((option, i) => (
            <button
              type="button"
              key={option}
              aria-pressed={choice === i}
              data-answer={i}
              onClick={() => choose(i)}
            >
              {option}
            </button>
          ))}
        </div>
        {id === 'platform' && (
          <div role="group" aria-label="Sample session" className="pp-session">
            {sessions.map((state) => (
              <button
                type="button"
                key={state}
                aria-pressed={session === state}
                onClick={() => setSession(state)}
              >
                {state}
              </button>
            ))}
          </div>
        )}
        <p className="pp-result" role="status">
          {result()}
        </p>
      </div>
      <div className="pp-art" data-pick={choice}>
        <Art choice={choice} choose={choose} session={session} />
      </div>
    </section>
  );
}
