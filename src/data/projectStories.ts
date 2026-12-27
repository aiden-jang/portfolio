import { requestBatch } from './requestBatch';
export type EngineeringStepArt = 'browser' | 'worker' | 'accounts' | 'feeds' | 'records' | 'globe';

export type EngineeringStory = {
  summary: string;
  steps: { title: string; detail: string; art: EngineeringStepArt }[];
  failure: { title: string; detail: string };
  tradeoff: string;
};

type ProjectStory = {
  evidence?: string;
  problem: string;
  result: string;
  decision?: string;
  built?: string;
  engineering?: EngineeringStory;
};

export const PROJECT_STORIES: Record<string, ProjectStory> = {
  iodine: {
    evidence:
      'Command approvals apply to specific commands and paths. Local embeddings suggest matches, and snapshots make agent edits reversible.',
    built:
      'Scoped terminal approvals, Undo with feedback to the AI agent and clickable file paths in agent output.',
    problem:
      'An IDE agent needs a useful way to reuse command approvals and undo edits without granting blanket permission.',
    decision:
      'Command suggestions use local embeddings. Each approval has a defined scope, and Iodine saves a snapshot before the agent edits a file.',
    result:
      'Approvals can be reviewed and revoked. Reverting a file also tells the agent its edit was undone, so the conversation stays in sync with the code.',
  },
  auth: {
    decision:
      'One service handles sign-in. Each app checks sessions through a shared library and chooses when to update it.',
    problem:
      'Every new app needed sign-in, recovery, and sessions. Rebuilding those each time meant more places for the same contract to drift.',
    result:
      'One account works across the apps. Each app pins a published SDK version and resolves identity without direct access to the session database.',
    engineering: {
      summary: 'Apps ask Accounts to resolve identity on the server through a versioned client.',
      steps: [
        {
          title: 'Browser',
          detail: 'The HttpOnly session cookie travels with the app request.',
          art: 'browser',
        },
        {
          title: 'App Worker',
          art: 'worker',
          detail: 'The auth client forwards the cookie to Accounts’ /auth/me endpoint.',
        },
        {
          title: 'Accounts + D1',
          art: 'accounts',
          detail: 'The service checks the session hash and expiry, then returns the user.',
        },
      ],
      failure: {
        title: 'When Accounts cannot answer',
        detail:
          'A network failure or 503 response resolves to unavailable. A 401 or 403 resolves to signed out. Consumers can distinguish a service outage from an expired session.',
      },
      tradeoff:
        'Central verification adds a network dependency. In return, apps share one session contract and never need direct access to the identity database.',
    },
  },
  meanwhile: {
    evidence:
      'The globe matches USGS and EMSC reports by time, distance and magnitude. Each agency’s measurements stay visible.',
    built: 'An interactive globe that brings natural-event feeds into one explorable view.',
    decision:
      'Each event keeps the original measurements from both agencies. The URL stores the camera position and active filters.',
    problem:
      'Natural events arrive through different feeds, at different speeds. The globe needs to show earthquakes, storms, volcanoes, fires, floods and aurora without making every source look equally certain.',
    result:
      'Earthquakes retain both agencies’ readings and magnitude scales. A shared link restores the camera, filters and pinned event.',
    engineering: {
      summary: 'Two earthquake feeds enter one store without losing their separate readings.',
      steps: [
        {
          title: 'Receive',
          art: 'feeds',
          detail: 'USGS polling and an EMSC WebSocket report events and revisions.',
        },
        {
          title: 'Match + retain',
          art: 'records',
          detail:
            'Time, distance and magnitude identify likely matches. Both readings stay attached.',
        },
        {
          title: 'Explore + share',
          art: 'globe',
          detail:
            'The globe shows both sources. A shared link restores the view and selected event.',
        },
      ],
      failure: {
        title: 'When a feed disconnects',
        detail:
          'A dropped EMSC socket reconnects with backoff while USGS keeps polling. The interface reports feed availability instead of presenting a partial view as complete.',
      },
      tradeoff:
        'Two earthquakes close together can look like a match. Showing the original readings lets people check how closely the reports agree.',
    },
  },
  worth: {
    built: 'Ranked collections with revisit logs and shareable lists.',
    decision:
      'Rankings, verdicts and return visits each have their own history. Moving a favorite down the list leaves earlier visits intact.',
    problem: 'It’s easy to forget which things you liked, and why you wanted to try them again.',
    result:
      'A second visit can move a drink up the ranking. The original note and past visits stay private when someone shares the list.',
  },
  owewell: {
    problem: 'A shared bill gets complicated when everyone ordered something different.',
    result:
      'People can split evenly, by shares, or by exact amounts. Balances stay in integer cents, and settlement suggestions reduce the payments needed to close the group.',
  },
  iguess: {
    problem: 'An AI drawing game still needs fair turns, scoring, and reliable multiplayer rooms.',
    result:
      'Five modes share one engine. Players can recover their identity and score after a brief disconnect, and model requests can try another provider when one fails.',
  },
  wherever: {
    problem: '“Anywhere is fine” rarely gets a group any closer to dinner.',
    result:
      'In majority mode, the first restaurant to clear the threshold wins. The server resolves votes and replaces a departed host after a grace period.',
  },
  bloomnote: {
    built: 'A note composer and an illustrated garden the recipient can open through a link.',
    decision:
      'The model returns a real flower species and a meaning for each part of the note. The service checks those choices before drawing the garden.',
    problem: 'A personal note deserves something more specific than a generic greeting card.',
    result:
      'The link opens straight into the recipient’s garden. Each flower carries a meaning from the note.',
  },
  mrrp: {
    built: 'A shared room with a pixel cat, mood check-ins and notes for two people.',
    decision:
      'The server reserves two seats. Notes wait for the recipient, and a day away carries no penalty.',
    problem: 'Keeping someone company from a distance shouldn’t become another obligation.',
    result:
      'Two people share a room through one link. Notes wait until they’re read, and a hard day brings the cat closer. Missing a day doesn’t cost anything.',
  },
};

export const CAREER_STORIES: Record<string, { problem: string; decision: string; result: string }> =
  {
    'monolith-django-rest-react-rewrite': {
      problem:
        'A sponsorship campaign needed shared inventory across multiple line items, and the ad-serving export already read inventory from the line items.',
      decision:
        'The React wizard saves inventory on the campaign. The Django API handles inheritance, and the PostgreSQL backfill supports dry runs and rollback.',
      result:
        'Shared inventory moved to the campaign while existing line-item targeting and the ad-serving export kept their data.',
    },
    'agentic-ai-playwright-framework': {
      problem:
        'The platform had no automated coverage, and its interface was being migrated from Angular to React.',
      decision:
        'Separate agents plan scenarios, write tests and repair selectors or waits when the interface changes.',
      result:
        'The framework became the platform’s first automated coverage and continues to run in a frontend package after the monorepo migration.',
    },
    'ad-slot-details-120-1-api-call': {
      problem:
        'Opening a slot fetched each linked line item separately. Large slots made around 120 API calls before the page was ready.',
      decision: 'The API joins the records on the server and returns them in a single response.',
      result: requestBatch.result,
    },
    'sponsorships-audience-extension-blackout-periods': {
      problem:
        'Publisher teams needed to reach more newsletters and manage budgets and creative schedules within a single sponsorship campaign.',
      decision:
        'The campaign editor divides a budget across line items. Creative Scheduling carries saved schedules through React, Django and the ad export, including for older clients.',
      result:
        'One campaign can target up to 35 newsletters. Each has its own share-of-voice check. Sales Pricing supplies the terms for reporting separately from ad delivery.',
    },
    'sales-pricing': {
      problem: 'Sales needed to record commercial terms for sponsorship campaigns.',
      decision:
        'Flat fees, cost per drop and CPM share one pricing model. The campaign API and React forms use this model while the existing ad settings still control delivery.',
      result:
        'The October 2026 rollout covered creating and editing prices. The export includes the fields the Reporting team selected.',
    },
    liveslides: {
      problem:
        'Publishers needed to preview animated creatives through LiveClicker while their existing ads kept serving. A redirected upload URL could interrupt the preview.',
      decision:
        'Django handles GIF generation and preview. On a redirect, the client asks for a fresh upload URL. Every retry shares the original deadline.',
      result:
        'Tests cover recovery after a redirect and stopping on repeated redirects or timeout. A preview or failed save leaves the active ad serving.',
    },
    cerberus: {
      problem:
        'Investigating delivery meant finding the right XML exports, comparing entity definitions, and reading separate ad-serving debug output.',
      decision:
        'The history scanner follows related records across XML exports. Compact snapshots let overlapping searches reuse results for the same export version, entity and parent.',
      result:
        'Cerberus shows the export history beside the ad server’s decision. Its debug output helped check whether LiveSlides GIFs kept their animation through delivery.',
    },
    'creative-mapping-v2': {
      problem:
        'Publisher ops needed to configure which creatives could target which placements in the ad-serving pipeline.',
      decision:
        'The Angular editor saves placement rules through a REST API. MySQL stores the rules that feed the XML export.',
      result:
        'Publisher operations teams can assign a creative to eligible newsletter placements in the editor.',
    },
    'google-ad-manager-native-integration': {
      problem: 'Publisher configuration needed to reach the native-ad delivery pipeline.',
      decision: 'The API puts native ad slots and their location rules in the XML export.',
      result:
        'The integration connected publisher settings to Google Ad Manager native ad serving.',
    },
    'publisher-account-migrations': {
      problem:
        'Inventory, campaigns and permissions needed to move between publisher accounts together.',
      decision:
        'Each transfer runs as one transaction. A failure at any step rolls back the entire move.',
      result: '13 publisher migrations, including BuzzFeed and Dotdash Meredith.',
    },
  };
