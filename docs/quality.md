# Quality checks

Use Node.js 22.22.2 or newer in the Node 22 line, matching CI and the DOM test
runtime. Install dependencies with `npm ci`.

## Automatic verification

```sh
npm run verify
```

This runs typechecking, lint, formatting, repository checks, unit and DOM tests,
and a production build. TypeScript rejects unused locals and parameters. The
repository checks cover source size, comments, documentation links and headings,
public asset references, and consistent search metadata. The unit test floor
prevents a partial or accidentally skipped suite from looking complete.

## Browser and accessibility regressions

Install the matching browser builds once, and again after updating Playwright:

```sh
npx playwright install chromium webkit
npm run test:browser
```

The browser suite builds the application and starts an isolated production preview
on port 4175. It refuses to reuse another server, so development mode or a stale
build cannot silently stand in for the current source. CI runs this suite after
`npm run verify` and installs the browser system dependencies on its runner. It sets
`PORTFOLIO_BUILD_READY=1` to test that verified build without building it again.
The standalone browser command still builds by default. Use the flag locally only
immediately after a successful verification, with no intervening source changes.

CI pins Ubuntu 24.04 to keep browser system dependencies stable across runner-image migrations.
Every change runs the core suite in Chromium and WebKit. It includes a live Corvette
handoff, desktop camera restart, Garage open and exit, Contact, the first short-phone
batching swipe, and the landscape batching deep link. CI also selects detailed Garage,
Intro, and portfolio flows when their code or assets change. Shared hooks and styles
enable all three groups. A missing commit comparison also runs all coverage.
Local runs include detailed checks by default. Set `PORTFOLIO_BROWSER_CORE_ONLY=1`
to reproduce the core selection locally.

Control search leaves IME composition keys to the input. Enter executes a command
only after text composition has finished; ordinary keyboard navigation remains available.

Intro zoom uses the same bounded controls on desktop and phones. Restarting the
camera restores the default framing and zoom. Reduced motion restores a still
view. Wheel and swipe gestures retain page scrolling, and zoom blends out as
the page leaves Intro so Contact keeps its fixed camera.

Project showcase checks exercise globe event links and retry, keyboard exit,
recorded Iodine undo/replay, Bean feedback, the flower meaning and the iguess flow.
They also keep screenshot history available through the inspector after removing
inline view controls from the supporting collection.

The suite checks desktop and phone layouts in Chromium and WebKit. It exercises
navigation, screenshot inspection, case studies, credits, keyboard focus and
scroll restoration, cold shared links, and a delayed effects download. Phone
checks enable touch input. The navigation cases exercise normal-motion case studies
and screenshot viewers as well as reduced-motion page navigation. They also check
the compact Garage controls entry, contextual camera reset, stable dock placement and
access to setup sharing. Unit checks cover a held manual camera angle and model
hit testing that rejects empty space and hidden geometry. Phone chrome checks cover
menu-only section navigation, touch dismissal without keyboard hints, visible
sharing feedback and a deliberately held next-car
download at narrow widths so loading feedback must clear the header.
Contact composition checks keep the copy centered within the layout viewport at
desktop, phone and short-phone sizes, excluding any reserved scrollbar gutter.
They check header/footer clearance and keep email actions in view.
Screenshot pixels require the red car to remain visible outside the copy; visual
review checks readability over the softened car.
A screenshot pixel check verifies that the default car
actually renders; it excludes the paint controls so those cannot disguise a blank
canvas. Screenshot capture and pixel assertions retry together within their existing
budgets. Each capture attempt is bounded so a transient browser capture error can
recover; persistent capture errors or missing car pixels still fail. Whole-test
retries remain disabled. A reflection check guards against dark halos cutting into the floor glow
beside bright headlights. Garage checks cover retired shared links, curated picker
focus and wrapping, numbered selection, reloads and a visible clean-capture scene.
The M4 check covers custom paint after a reload. The Countach check uses one model load per engine, resizing between phone and
desktop while checking shared paint, default restoration and picker focus. The
clock is fixed for consistent studio lighting. Car-detail checks load each supported
model once per engine, resize between phone and desktop, exercise keyboard
activation and reset on selection, and check that unrelated cars hide the controls.
Real-model unit fixtures check DRS isolation and restoration. The Supra keeps its
normal lighting without an interactive headlight control.

The delayed-effects case also counts successfully created graphics contexts:
startup must reuse the scene’s WebGL context and load the pre-rendered glow without
creating a 2D canvas. The same case still requires the car to render visibly.
Navigation unit checks cover initial position settling and delayed font layout
without requiring a resize or scroll to reveal the Intro controls.

The retired M1 rendering check resizes one shared-link scene across desktop, tablet
and phone layouts. Screenshot pixels require its red and blue Motorsport colors in
Dusk and Night. The same flow checks that the lighting control cycles through
Studio and serializes the selection in the share URL. A separate flow checks
picker exclusion, focus, reloads,
rejoining the curated garage and both creator credits, keeping repeated model loads
within the existing test budgets.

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

Use the [first-visit walkthrough](visitor-review.md) to observe project discovery,
engineering explanations, résumé access and contact on actual phones. Its results
remain unverified until those sessions happen.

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
About, Experience and case studies. Check both the initial HTML and the rendered
page. After deployment, use URL Inspection in Google Search Console to test the
live homepage and request indexing.

## Review artifacts

Keep generated screenshot sets, videos, traces and run reports in ignored
`test-results/` output or a temporary local directory. CI artifacts should expire.
Commit authored design references and a small curated set of README images only;
keep runtime and installation assets separate. Earlier audit records remain in Git
history. Use synthetic data and remove private information from shared evidence.

Curated Front, Profile and Detail camera views are available through Garage on Intro.
They animate to the selected angle, use fitted framing for portrait screens, and
switch immediately under reduced motion. Dragging interrupts a transition; Reset
restores the opening angle and zoom. Contact keeps its authored fixed camera.

Photo mode is available from Garage on Intro. It keeps the current car, paint,
lighting and camera view, with framing controls and an Escape/Exit action. Captures
read the completed renderer frame without enabling a permanently preserved drawing
buffer. The exported PNG adds the car, finish and portfolio signature; preview,
retake and download remain available when native file sharing is unsupported.
