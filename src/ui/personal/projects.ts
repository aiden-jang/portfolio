import type { PersonalId } from '../personalRoutes';

type PersonalStory = {
  tone: string;
  category: string;
  headline: [string, string];
  intro: string;
  notes: [string, string][];
  action: string;
  next: PersonalId;
};

export const projects: Record<PersonalId, PersonalStory> = {
  bloomnote: {
    tone: '255,185,204',
    category: 'Illustrated notes',
    headline: ['A garden', 'for a friend.'],
    intro: 'Each flower in the garden takes its meaning from a line in a personal note.',
    notes: [
      [
        'How a note becomes a flower',
        'The model pairs a line from the note with a real flower species. Each species gives the garden a distinct shape and color.',
      ],
      [
        'What the sender sees',
        'The sender can follow progress as the garden grows. The service checks each flower before drawing it and reports any errors.',
      ],
    ],
    action: 'Plant a flower',
    next: 'iguess',
  },
  iguess: {
    tone: '199,181,255',
    category: 'Drawing game',
    headline: ['Can you beat', 'the guesser?'],
    intro: 'The AI takes a turn at the board. It can draw, guess and lose just like everyone else.',
    notes: [
      [
        'Five ways to play',
        'Classic rounds, AI drawing, AI guessing, team battles and duels share one engine for turns and scoring. Each mode supplies its own rules.',
      ],
      [
        'The drawing in motion',
        'The room records each stroke as it happens. A separate Worker turns those strokes into an image the AI can guess from.',
      ],
    ],
    action: 'Draw a round',
    next: 'mrrp',
  },
  mrrp: {
    tone: '255,190,147',
    category: 'A shared room',
    headline: ['A room', 'for two.'],
    intro:
      'Two people share a room with Bean, a pixel cat. On a hard day, she sits a little closer.',
    notes: [
      [
        'A room for two',
        'One person checks in with Bean. The other can sit with her or leave a note for later.',
      ],
      [
        'A day away',
        'Bean doesn’t go hungry while you’re gone. There are no streaks to keep up with, and notes wait until you come back to read them.',
      ],
    ],
    action: 'Visit Bean',
    next: 'wherever',
  },
  wherever: {
    tone: '255,173,146',
    category: 'Group dining',
    headline: ['Pizza or', 'tacos?'],
    intro: 'Everyone swipes on nearby restaurants. The first place with a majority wins.',
    notes: [
      [
        'Why a majority?',
        'The group can pick a place even if one friend is still swiping. Google Places supplies nearby options.',
      ],
      [
        'If the host leaves',
        'A Durable Object keeps the votes and the room connection together. If the host doesn’t return after a short wait, someone else takes over.',
      ],
    ],
    action: 'Choose dinner',
    next: 'owewell',
  },
  owewell: {
    tone: '146,226,203',
    category: 'Shared expenses',
    headline: ['The extra', 'cent.'],
    intro:
      'Split a bill without an account. Try dividing $48.01 between friends and see where the last cent goes.',
    notes: [
      [
        'Whole cents',
        'The app and API both use whole cents. The totals agree whether friends split evenly, by shares or by exact amounts.',
      ],
      [
        'Fewer payments',
        'The app pairs people who owe money with those who covered the bill. Each payment link includes the amount due.',
      ],
    ],
    action: 'Split a bill',
    next: 'worth',
  },
  worth: {
    tone: '244,220,144',
    category: 'Personal archive',
    headline: ['The corner', 'slice.'],
    intro:
      'A private archive for the things you try. Rank the slices in your neighborhood and remember which one to order again.',
    notes: [
      [
        'A call and a ranking',
        'A slice can be a favorite without taking first place. The verdict stays separate from the ranking, and each visit gets its own entry.',
      ],
      [
        'What friends can see',
        'A shared list shows a snapshot of the ranking. Notes, photos, dates and past visits stay private. The link expires after seven days, and the owner can revoke it sooner.',
      ],
    ],
    action: 'Save a favorite',
    next: 'platform',
  },
  platform: {
    tone: '174,202,255',
    category: 'Accounts',
    headline: ['When sign-in', 'goes offline.'],
    intro:
      'One account works across four apps. An outage and an expired session need different responses.',
    notes: [
      [
        'One place to sign in',
        'The accounts service handles email and password, Google sign-in and passkeys. Each app checks the session through the same library.',
      ],
      [
        'What each app decides',
        'Each app decides when to require a session and pins its own version of the library. That lets the apps adopt updates on separate schedules.',
      ],
    ],
    action: 'Explore worth',
    next: 'bloomnote',
  },
};
