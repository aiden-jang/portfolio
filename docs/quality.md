# Quality checks

Use Node.js 22.22.2 or newer in the Node 22 line, matching CI and the DOM test
runtime. Install dependencies with `npm ci`.

## Automatic verification

```sh
npm run verify
```

This runs the dependency audit, typechecking, lint, formatting, repository checks, unit and DOM tests,
and a production build. TypeScript rejects unused locals and parameters. The
repository checks cover source size, comments, documentation links and headings,
public asset paths in JavaScript, TypeScript and CSS, and consistent search metadata.
Asset tests cover model files, thumbnails, collection lighting presets and responsive plates. The unit test floor
prevents a partial or accidentally skipped suite from looking complete.

## Browser and accessibility regressions

Install the matching browser builds once, and again after updating Playwright:

```sh
npx playwright install chromium webkit
npm run test:browser
```

The browser suite builds the application and starts an isolated production preview
on port 4175. It refuses to reuse another server, so development mode or a stale
build cannot silently stand in for the current source. After `npm run verify`, each
CI job uses the Playwright CLI installed by `npm ci` to install its browser and system
dependencies. This keeps browser revisions in sync with `package-lock.json`. CI sets
`PORTFOLIO_BUILD_READY=1` to test that verified build without building it again.
The standalone browser command still builds by default. Use the flag locally only
immediately after a successful verification, with no intervening source changes.

CI pins Ubuntu 24.04 to keep browser system dependencies stable across runner-image migrations.
Every change runs the core suite in Chromium and WebKit. It includes a classic Corvette
handoff, desktop camera restart, Garage open and exit, Contact, the first short-phone
batching swipe, and the landscape batching deep link. CI also selects detailed Garage,
Intro, and portfolio flows when their code or assets change. Shared hooks, styles and changes under `e2e/`
enable all three groups because a spec can mix detail tags. A missing commit comparison also runs all coverage.
Local runs include detailed checks by default. Set `PORTFOLIO_BROWSER_CORE_ONLY=1`
to reproduce the core selection locally.

Chromium groups whole files by recorded test time. The planner discovers the selected
tests with Playwright, assigns the longest files to the lightest workers first and
checks each group against discovery. Refresh `scripts/chromium-seconds.json` from
the average seconds per test in each file after a full green run when the load
drifts. This scales estimates down when detailed tests are omitted. WebKit uses Playwright’s native sharding.

Coverage includes keyboard navigation, dialog focus, shared links, browser history,
garage loading and recovery, project interactions and screenshot inspection.
Phone profiles emulate touch input. The rendering suite also checks retired cars
that remain reachable through shared URLs.

Axe checks WCAG A and AA rules on the page and open dialogs. The tests use the real
models, images and interface. Local telemetry endpoints are stubbed because they
are unrelated to the portfolio's interactions.

For a focused run:

```sh
npm run test:browser -- --project=webkit
```

Failed browser tests retain screenshots, context and traces in `test-results/`.
Use the trace path printed in the failure output with `npx playwright show-trace`.
Generated browser output is ignored by Git and repository source scans.

## Visual and device review

Passing automation does not establish visual quality or physical-device behavior.
Inspect the changed surfaces at desktop, tablet and narrow-phone widths, including
short viewports. Review readable copy, control targets, fixed navigation, loading
and failure states, reduced motion and the Contact arrival. Keep generated evidence
in an ignored local output directory and summarize relevant findings in the change description.

WebKit is an engine check; it does not replace testing Safari on a physical iPhone.
Screen-reader audio, touch gestures and actual device performance still require
manual checks. Record unavailable checks explicitly rather than treating them as
passed.

For a first-visit review, ask someone on a physical phone to find a case study,
explain Aiden’s contribution, open the résumé and locate the email link.
Record where they hesitate without guiding their route.

When reviewing loading or GPU changes, use a throttled local preview and inspect
resource cleanup and shader diagnostics. Local timing does not replace physical-phone
or field measurements.

## Deployment and search updates

Run `npm run verify` and `npm run test:browser` before publishing. Check GitHub
Actions and the Vercel production deployment separately. Once Vercel finishes,
open the [homepage](https://www.aidenjang.com/), a shared case study and a shared
garage setup in a fresh tab. Confirm that icons, screenshots and models load.

When changing [search metadata](architecture.md#initial-html-and-search-metadata),
check the canonical URLs and preserve `data-nosnippet` on employer details in
Experience and case studies. Check both the initial HTML and the rendered
page. After deployment, use URL Inspection in Google Search Console to test the
live homepage and request indexing.

## Review artifacts

Store screenshots, traces, mockups and review notes outside the tracked tree.
Use a temporary directory for comparisons and `test-results/` for Playwright.
Remove private information before sharing evidence.
