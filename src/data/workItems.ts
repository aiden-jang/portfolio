import type { WorkDetail } from '../types';
import { ENGINEERING_WORK } from './engineeringWork';

/** The `#work/...` fragment for an entry. Two entries sharing one would share a URL. */
export function workId(item: WorkDetail): string {
  return (item.slug ?? item.shortName ?? item.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const WORK_ITEMS: WorkDetail[] = [
  {
    title: 'A platform of shipped side projects',
    displayTitle: 'Shared sign-in',
    context: 'Personal platform',
    summary: 'A single sign-in service and a shared library for checking sessions across apps.',
    body: [
      'The accounts service handles identity for the apps on aidenjang.com. It runs on Cloudflare Workers, with D1 and Durable Objects supporting storage and rate limits.',
      'Apps forward the shared session cookie to /auth/me through @aidenjang/auth-client, without accessing the identity database. The service supports email and password, Google sign-in and passkeys.',
      'Each app pins a version of the SDK and decides which actions require a session. Changes to the shared interface ship in a new version.',
    ],
    stack: [
      'Cloudflare Workers',
      'Durable Objects',
      'D1',
      'OIDC',
      'npm SDK',
      'TypeScript',
      'React',
    ],
    mark: 'auth',
    shortName: 'platform',
    tagline: 'One login, every app.',
    link: { label: 'Visit the sign-in hub', url: 'https://accounts.aidenjang.com' },
    links: [{ label: 'Source code', url: 'https://github.com/aiden-jang/auth' }],
  },
  {
    title: 'meanwhile. — the planet, live',
    context: 'Side project',
    summary:
      'A live globe for natural events. One earthquake can have two depth estimates, each with its own source.',
    body: [
      'The globe brings earthquakes, storms, volcanoes, wildfires, floods and aurora into one view. Hover for a summary, pin an event, or share a link that restores the camera and filters.',
      'USGS and EMSC often assign different identifiers, times and locations to the same quake. The globe matches likely pairs and preserves the readings and magnitude scales from both agencies.',
      'The globe lists source reports and matched events separately. It also flags gaps in coverage and labels accelerated playback.',
    ],
    stack: ['Three.js', 'WebGL', 'TypeScript', 'React', 'WebSockets', 'Cloudflare'],
    mark: 'meanwhile',
    slug: 'meanwhile',
    shortName: 'meanwhile.',
    tagline: 'The planet, live.',
    moment: 'wanting to know what the planet is up to without a news cycle attached',
    principle: 'Keep the original readings visible so people can compare the agencies’ estimates.',
    link: { label: 'Open meanwhile.', url: 'https://meanwhile.aidenjang.com' },
    links: [
      {
        label: 'Open Float Dive',
        url: 'https://meanwhile.aidenjang.com/#story=float&choice=recorded/6901932/268/1792482240000&chapter=317&v=observe',
      },
      { label: 'Source code', url: 'https://github.com/aiden-jang/meanwhile' },
    ],
  },
  {
    title: 'worth: keep your own taste',
    context: 'Side project',
    summary:
      'A private archive for ranked collections, return visits and workout logs. A quick verdict can be Favorite, Meh or Not again.',
    body: [
      'Collections hold things you try. Activities track dated events such as gym sessions. Each entry can have its own verdict, ranking, notes and photos.',
      'A Cloudflare Worker serves the React app and API. D1 stores entries and small photos. Private routes verify the session with Accounts. Shared rankings omit notes, dates, photos and history. Links expire after seven days and can be revoked earlier.',
      'The archive starts empty. Search, exports, photo-inclusive backups and validated restore make records easier to find and take elsewhere.',
    ],
    stack: ['React', 'TypeScript', 'Cloudflare Workers', 'D1', 'Hono'],
    mark: 'worth',
    shortName: 'worth',
    tagline: 'Keep the good stuff. Meh is also a valid answer.',
    moment: 'remembering whether something deserves another go',
    principle:
      'A quick verdict records how something felt. A ranking shows where it stands, and past visits show how that changed.',
    link: { label: 'Open worth', url: 'https://worth.aidenjang.com' },
  },
  {
    title: 'iguess: real-time draw-and-guess vs an AI',
    context: 'Side project',
    summary:
      'A live drawing game where the AI can take a turn, make a bad guess and lose to your friends.',
    body: [
      'Five modes share one engine for turns, scoring and phases. Classic play, AI guessing, AI drawing, team battles and duels each supply their own rules.',
      'One Durable Object owns each room’s WebSocket state and stroke log. An AI Worker rasterizes strokes and tries available vision providers, with a mock provider as a fallback. The Worker reports an error if no provider succeeds.',
      'Server-side rate limits, room and connection caps, and an AI-spend budget bound the workload. Reconnecting players can recover their identity and score within a grace window.',
    ],
    stack: [
      'Cloudflare Workers',
      'Durable Objects',
      'WebSockets',
      'Canvas',
      'Vision LLM',
      'TypeScript',
      'React',
    ],
    mark: 'iguess',
    shortName: 'iguess',
    tagline: 'Pictionary vs. a robot.',
    moment: 'turning a bad doodle into a tiny event',
    principle:
      'The AI follows the same rules as everyone else. It can score a point or miss a simple sketch.',
    link: { label: 'Play iguess', url: 'https://iguess.aidenjang.com' },
  },
  {
    title: 'owewell: split bills, settle up',
    context: 'Side project',
    summary:
      'A group can edit the same bill, split it down to the last cent and see who owes whom.',
    body: [
      'Groups can split expenses evenly, by shares or by exact amounts. A Durable Object syncs changes, while integer cents keep the arithmetic consistent between the API and interface.',
      'Settlement suggestions match debtors with creditors to produce a short payment list. Payment links carry the amount into supported payment apps.',
    ],
    stack: ['Cloudflare Workers', 'Hono', 'D1', 'Drizzle', 'Durable Objects', 'React'],
    mark: 'owewell',
    shortName: 'owewell',
    tagline: 'Who owes whom, no drama.',
    moment: 'ending the trip without spreadsheet energy',
    principle:
      'Handle the arithmetic first, then show people a short list of payments to settle the group.',
    link: { label: 'Open owewell', url: 'https://owewell.aidenjang.com' },
  },
  {
    title: 'wherever: group restaurant picking',
    context: 'Side project',
    summary:
      'A group votes on nearby restaurants in real time. Dinner plans survive even if the host leaves.',
    body: [
      'People join a room and swipe on nearby restaurants from Google Places. In the default majority mode, a restaurant wins once enough people vote for it. The app can be installed on a phone.',
      'One Durable Object owns the votes and WebSocket session. It replaces a departed host after a grace period, and scheduled cleanup removes stale sessions.',
    ],
    stack: ['Cloudflare Workers', 'Hono', 'Durable Objects', 'D1', 'Drizzle', 'PWA', 'React'],
    mark: 'wherever',
    shortName: 'wherever',
    tagline: 'Swipe. Eat. No arguing.',
    moment: 'escaping the group-chat decision spiral',
    principle: 'A majority lets the group pick dinner while one friend is still deciding.',
    link: { label: 'Open wherever', url: 'https://wherever.aidenjang.com' },
  },
  {
    title: 'bloomnote: write a note, grow a garden',
    context: 'Side project',
    summary: 'A personal note becomes an illustrated garden that opens with a link.',
    body: [
      'The model pairs real flower species with meanings drawn from the note. Those choices shape the garden, which the recipient opens through a link.',
      'Generation uses structured function calling and streams progress over server-sent events. Requests have a timeout and retry handling, and flower data is validated before use. Generation failures are reported to the sender.',
    ],
    stack: ['Cloudflare Workers', 'LLM', 'TypeScript', 'React'],
    mark: 'bloomnote',
    shortName: 'bloomnote',
    tagline: 'A note, then a garden.',
    moment: 'making a specific feeling feel kept',
    principle: 'A detail from the note gives each flower its meaning.',
    link: { label: 'Open bloomnote', url: 'https://bloomnote.aidenjang.com' },
  },
  {
    title: 'mrrp: a cat that belongs to exactly two people',
    context: 'Side project',
    summary: 'Two people share a room with a pixel cat, check in and leave notes for each other.',
    body: [
      'A Durable Object reserves two seats per room. One person’s check-ins shape the cat’s behavior. The other can leave a note or sit with her. Neither needs an account.',
      'On a hard day, Bean sits closer. There are no read receipts, streaks or penalties for missing a day.',
      'Notes advance when the recipient reads them, with a daily limit based on their local time. The room also uses their clock for its light and daily routines.',
      'The room and cat use hand-drawn pixel art on a canvas. The app caches its shell so it can open offline. Live room updates need a connection.',
    ],
    stack: ['Cloudflare Workers', 'Durable Objects', 'React', 'Canvas', 'TypeScript', 'PWA'],
    mark: 'mrrp',
    shortName: 'mrrp',
    tagline: 'A room for two, with Bean.',
    moment: 'being close without needing to perform closeness',
    principle: 'Notes wait for their recipient. There’s no deadline to reply.',
    link: { label: 'Make a room', url: 'https://mrrp.aidenjang.com' },
  },
  ...ENGINEERING_WORK,
  {
    title: 'iodine',
    shortName: 'iodine',
    mark: 'iodine',
    contribution: true,
    tagline: 'Keep the human in control of the agent.',
    context: 'Open source · Contributor',
    summary:
      'Open-source contributions to Iodine, a TypeScript IDE, cover terminal approvals, Undo for AI edits and links from agent replies to source files.',
    body: [
      'Local embeddings suggest similar commands. Approval rules check the command signature and path, including hidden paths, before reusing a decision.',
      'Iodine saves a snapshot before an agent edit. Undo warns about newer changes, restores the file and tells the agent that its edit was reverted.',
      'File paths in assistant replies and tool results open in the editor. A line number takes the reader straight to that line.',
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'Local embeddings', 'Open source'],
    link: {
      label: 'See iodine contributions',
      url: 'https://github.com/hyunwookshin/iodine/commits/main/?author=aiden-jang',
    },
  },
];
