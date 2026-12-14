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
    headline: ['A few words,', 'a whole garden.'],
    intro:
      'I built a way to send a note as a garden. Each flower has a meaning drawn from something you wrote.',
    notes: [
      [
        'How a note becomes a flower',
        'I ask the model to choose real flower species and connect each choice to a line in the note. The species give the garden its colors and shapes.',
      ],
      [
        'What the sender sees',
        'I stream progress while the garden grows. The service checks the flower data before drawing it and lets the sender know if the request fails.',
      ],
    ],
    action: 'Plant a flower',
    next: 'iguess',
  },
  iguess: {
    tone: '199,181,255',
    category: 'Drawing game',
    headline: ['A race to', 'name the doodle.'],
    intro:
      'I built a drawing game where an AI can take a turn, make a bad guess and lose to your friends.',
    notes: [
      [
        'Five ways to play',
        'I wrote one engine for turns and scoring. Classic play, AI drawing, AI guessing, team battles and duels plug their own rules into it.',
      ],
      [
        'The drawing in motion',
        'I store the strokes in the room as players draw. A separate Worker turns them into an image for the AI to guess from.',
      ],
    ],
    action: 'Draw a round',
    next: 'mrrp',
  },
  mrrp: {
    tone: '255,190,147',
    category: 'A shared room',
    headline: ['Two people,', 'one little cat.'],
    intro:
      'I made a room for two people and a pixel cat named Bean. On a hard day, she sits a little closer.',
    notes: [
      [
        'A room for two',
        'I built each room around two seats. One person checks in with Bean and the other can sit with her or leave a note to find later.',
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
    headline: ['Everyone says', '“wherever.”'],
    intro:
      'I built a way to pick dinner together. Everyone swipes on nearby restaurants, and the first place with a majority wins.',
    notes: [
      [
        'Why a majority?',
        'I made a majority the default so a group can pick a place even if one friend keeps swiping. Restaurant options come from Google Places.',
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
    headline: ['One dinner,', 'down to the cent.'],
    intro: 'I built a bill splitter that keeps expenses in sync and works out who should pay whom.',
    notes: [
      [
        'Whole cents',
        'I store and send every amount as a whole number of cents. That keeps the interface and the API in agreement across equal splits, shares and exact amounts.',
      ],
      [
        'Fewer payments',
        'I match people who owe money with those who covered the bill. Everyone sees a short list of transfers with payment links that include the amount.',
      ],
    ],
    action: 'Split a bill',
    next: 'worth',
  },
  worth: {
    tone: '244,220,144',
    category: 'Personal archive',
    headline: ['Would you', 'order it again?'],
    intro:
      'I built a private archive for the things I try. A quick call captures how I felt, and a ranking tells me where it stands.',
    notes: [
      [
        'A call and a ranking',
        'A dish can be a favorite without taking first place. I kept calls separate from rankings and gave revisits their own history.',
      ],
      [
        'What friends can see',
        'A shared list is a snapshot. I leave out the notes, photos, dates and history. The link expires in seven days, and the owner can revoke it sooner.',
      ],
    ],
    action: 'Save a favorite',
    next: 'platform',
  },
  platform: {
    tone: '174,202,255',
    category: 'Accounts',
    headline: ['One account,', 'many small apps.'],
    intro:
      'I built a sign-in service for my apps and a small library each app uses to check a session.',
    notes: [
      [
        'One place to sign in',
        'The accounts service handles email and password, Google sign-in and passkeys. Each app checks the session through the same library.',
      ],
      [
        'What each app decides',
        'Each app decides which actions need a session and pins a version of the library. I can update the shared interface while the apps adopt it at their own pace.',
      ],
    ],
    action: 'Explore worth',
    next: 'bloomnote',
  },
};
