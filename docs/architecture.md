# Architecture

## Portfolio navigation

The homepage loads Signal from `index.html` and `src/signal/main.js`. Work, Experience,
Garage and Contact are scroll destinations. The three featured cars stay in the
page. Explore Garage opens `/garage/` with the selected car and lighting. Back
restores the selection, scroll position and keyboard focus. A direct Garage
visit returns to `/?start=garage`.

The Signal dialog has two views, Projects at `/#projects` and Engineering at
`/#engineering`. It loads on demand, pauses the film while open and returns
focus to its launcher. Saved `/work/` bookmarks open the corresponding view or
the Experience chapter. Both `/#about` and `/work/#about` lead to the homepage.
The Markdown profile is available by direct link at `/work/#agent`. The Work
entry also includes a directory of native links for browsers without JavaScript.
Bookmarks for `/classic/` redirect to Signal, preserving the query and fragment.
Saved scene parameters, story links and older homepage anchors open the
compatibility reader at `/saved/`.

The opening film uses the F40. The Garage chapter and Contact share one
waterfront scene and a choice of three cars. The standalone viewer at
`/garage/` has a separate collection. Its car IDs come from the same registry.

## Classic reader and showroom

`src/App.tsx` composes the decorative scene, page chrome and content. It keeps the
scene behind a lazy-loading boundary so portfolio content can load independently.
`SceneBoundary` contains scene failures without replacing the page. An unavailable
WebGL context shows a static showroom preview with retry and project navigation,
while unavailable garage actions leave the controls and command search.
`SceneHealth` also reports a lost rendering context through that boundary.
Retry remounts the scene and retains the selected model, paint and lighting.

`useNavigation` tracks section positions, keyboard navigation and scroll targets.
`PortfolioHeader` and `NavigationLinks` use the shared section definitions in
`config.ts`. Garage controls and pointer gestures are limited to the opening scene.

`RearFinish` drives the F40 sequence and renders Contact. The slider, keyboard
controls and Garage notes share the frames in `wing-art/` through
`rear-finish-art.ts`. The closing view keeps the email, copy action, social links
and model credits accessible independently of WebGL. Contact uses that same
backdrop. The clay and paint frames are available before the canvas draws.

`CarControls` gives paint, lighting and optional interactions stable sizes while
they are in use. Unsupported interactions collapse, and fixed-livery cars use a
compact label. The bar adapts when switching cars without reserving empty slots;
label, icon, loading and feedback changes do not move neighboring controls.
The picker, paint, lighting and details share one panel with consistent control
corners and utility type. Phone controls occupy a second row inside that panel;
picker text truncates within fixed-height rows. The floating duplicate car caption
is omitted. Header actions and garage controls share the same control tokens. Tablet controls
use a full-width picker above labeled actions. Short landscape screens retain a
compact dock and separate orbit/reset space. Compact paint opens a native popover
with every finish, while normal desktop swatches retain larger invisible targets.
Reading sections use content-led heights, matching heading sizes and clearer
metadata; the default project list avoids repeating an ownership label on every card.

A check identifies the selected car in the picker. Keyboard focus has its own
outline. Browsing does not change the car until activation. The command menu
uses one active result for both pointer and keyboard navigation, without retaining
a hover highlight on the previous result. Commands are grouped into garage actions,
section navigation and cars, with one flat keyboard order across the groups.
Selecting a car command reveals the showroom.

## Classic scene and state

`three/Scene.tsx` composes the canvas, models, lighting, floor and effects.
Effects have their own lazy-loading boundary inside the canvas, so their download
does not block mounting the scene or starting the model request. Rendering pauses
in reading sections.
`CameraRig` combines section poses, pointer offsets and intro motion. `carFraming`
caches visible model bounds and fits a resized manual view without changing its
angle. The cinematic camera loops once the selected car is ready. Dragging
hands its current angle to manual orbit, and scrolling stops the loop for the
handoff to Featured work. The camera control replays the loop or restarts
it after a drag. With reduced motion, it restores the default still view after
manual adjustments. Garage controls include Reset camera view, sharing and randomization
alongside keyboard navigation. Film grain is static.
`carHitTest` raycasts only the loaded model, excluding hidden meshes. A tap on the
car briefly boosts its existing lamps without camera shake or a floor-glow pulse;
empty intro space does not trigger it. Cars without road lamps omit this response.
The command menu provides the same light response without requiring a pointer.

The composer and reflection target disable floating-point multisampling because it
produces blank targets in the tested WebKit engine. SMAA smooths the final scene
instead, including the reflection; DOM text is unaffected.
`Effects` builds its pass graph directly on the scene renderer, avoiding a second
WebGL context for capability detection. It keeps the HDR bloom and ACES pass before
SMAA, resizes the buffers with the viewport, and disposes the graph on unmount.
Intro defaults to Blue Hour on the waterfront. After Hours uses a windowed garage
and Studio uses the concrete room. The skyline wraps around the original orbit,
and only the selected skyline loads. The opening still stays up while the car,
floor and selected environment settle.
In Studio, the room, floor and Ferrari finish share the recessed
light's position so the concrete wash and paint and glass reflections agree
through an orbit. `studioReflection` reuses the live reflection target for the
satin floor, with contact shadows fitted to the current car's geometry.
The Ferrari's Studio shots include a rear three-quarter and a front-wheel
close-up in Garage and Photo mode. The close-up pivots around the loaded
wheel and widens back to the full car on a long drag. The standalone Garage offers
Studio, After Hours and Blue Hour. The camera panel includes pop-up headlights on
compatible cars. Older Blackout and Dusk links still open.
The floor glow loads a lossless texture instead of creating another canvas.
Regenerate it with `npm run generate:glow`; the generator verifies that encoding
preserves every RGBA value from the original gradient.

The Zustand store separates infrequently updated UI state from mutable scene
references. Frame updates mutate references rather than rerendering the page.
Car selection resets paint/material references through a shared store action.
Each car declares a named default finish in `cars.ts`; the Ferrari retains its
authored red. `paint.ts` owns the complementary swatches, color labels and strict
hex parsing. The existing `paint=original` URL token restores the selected car's
curated default; explicit six-digit hex links remain usable after palette updates.
Each car has a short list of finishes. Desktop hover and keyboard focus preview a
color without changing the shared URL. A click or tap commits it. A
`fixedLivery` car retains its authored finish. Paint controls, repaint
commands and paint shortcut hints are hidden; color actions, shared links and
randomization preserve its original livery. Picker previews show each car's default finish.
`useSceneUrl` restores and synchronizes the selected car, paint and lighting;
`sceneLink` builds garage links; `browserSharing` handles native sharing, cancellation
and clipboard fallback. `useShareFeedback` owns request ordering, feedback timers
and invalidation when the active story or preview changes. Garage links preserve
case-study fragments.

`Car` owns asynchronous GLB loading and disposal. `carHelpers` handles world-space
vertex fitting, material detection, baked-plane handling and resource cleanup.
`loadCarModel` aborts superseded downloads before decoding while passing the original bytes to
the same GLTF/Meshopt loader. Scene cleanup also cancels optional cache-warming downloads.
The selected download stays in Three's loading manager through decoding, with balanced completion
on success, failure or cancellation, so the loading banner remains accurate.
Retired models release shared geometry, materials, textures and decoded image
bitmaps once each; GPU texture disposal alone does not release decoded images.
`modelFinishes` applies verified, material-specific finish corrections without
changing geometry or texture detail. Cars with ambiguous paint surfaces declare a
material name; a missing explicit target disables repainting instead of selecting
an unrelated surface. Fixed-livery models omit paint actions.

`popupHeadlights` samples the Miata's authored opening clip and keeps its warm bulb
materials and hinge-mounted lights in sync with the pose. `carDetails` moves each
F1 model's existing DRS joint; those movements are runtime animations, rather than
supplied clips. `useCarDetails` resets and disposes these interactions on selection
changes. Reduced motion snaps detail poses.

The stable car registry and curated picker order are separate. Retired cars retain
their original IDs, models and credits for existing shared links. The closing F40
and a small companion warm the HTTP cache only when the browser reports a
fast connection without data saving; missing connection information disables
these optional downloads. In the standalone Garage a sustained hover or keyboard focus
on a car or navigation arrow can warm a single model on the same fast connections.
Opening the Garage alone never triggers neighboring downloads. Per-model source,
licensing, optimization and material decisions live in
[the model license review](model-licenses.md).

Lighting combines the themed key/fill/rim lights with a locally generated, low-intensity
studio environment for readable metallic surfaces. Effects bloom in HDR, then apply
ACES tone mapping and SMAA. Keep tone mapping before edge smoothing. Thin glazing uses alpha
transparency with its authored tint and opacity instead of multisampled refraction
targets for the main view and its reflection. Multisampling
stays off for WebKit compatibility. The scene stops drawing continuously behind
open dialogs and in hidden tabs, resuming when the car becomes available again.
Shader diagnostics stay enabled in development; production skips synchronous
shader-log reads without changing shaders, materials or rendering quality.
Reduced-motion scenes render around input, model loading and layout changes, then
rest instead of drawing identical frames continuously. Model readiness is reported
after its first rendered frame.

The `?clean` capture mode keeps the scene visible without section bounds or page
chrome, with a fixed camera. Use it for model previews; normal browsing continues
to derive visibility from actual section positions.

## Projects and dialogs

The Projects view leads with meanwhile. and Iodine. `ProjectCovers` pairs each
personal project with an interactive preview, a link to its standalone page and
a separate external destination. The selected cover travels in the URL. When
returning from a project, `workIndexNavigation` restores the original control
and its position in the viewport. Project notes use the order in
`WORK_INDEX_PROJECTS`. Previous and next stay within either the personal and
open-source projects or the employer case studies.

`src/ui/personalRoutes.ts` maps project IDs to pages under `/cases/` and to
the relevant demonstration. Vite renders the initial page and its social
metadata at build time. The personal pages use a separate browser entry so
opening a shared link does not load the garage. The classic reader keeps the
`#work/` links for quick notes and screenshot inspection. Sharing from those
notes uses the project’s canonical URL. `legacyProjectLink.ts` upgrades saved
Meanwhile anchors and query parameters before navigation runs.

In the creative studio, a visitor can choose a flower, write a note, sketch
on paper and visit Bean. The drawing and the postcard use the same scene
renderer. The draft stays in the browser tab, and the visitor can download the
postcard locally. At the dinner table, the visitor chooses a meal, assigns a
share of the bill and saves a favorite. The demonstration keeps this order
through a visit to the project notes. These interactions use local examples.

`EngineeringStory` renders the meanwhile. and Accounts flows, failure cases
and tradeoffs from `projectStories.ts`. These descriptions follow the source
implementations, and their case studies link to the public repositories.
On phones, the reader places its screenshot before the longer explanation. Source
links and sharing remain available in a keyboard-accessible overflow control; Escape
closes that control before dismissing the reader.
`SystemSketch` adds static line illustrations to those same steps. Text carries the
system behavior; the sketches remain decorative and inherit the reading palette.

Project records live in `src/data/`. The interactive page copy lives in
`src/ui/personal/projects.ts`. `Sections` connects the quick notes to browser
history and `ScrollBody` maintains each story’s reading position. Case-study
opening and history-driven closing share the native view transition when available.
Duplicate history events do not restart it, and superseded callbacks cannot restore
an older story or clear a newer transition’s target.

Case studies, commands and credits share `useDialogFocus` for focus trapping and
restoration, and `usePageScrollLock` for background scroll locking. Screenshot and car browsers
use native dialogs for native modal focus behavior. A nested screenshot retains
its parent’s lock and returns focus to its trigger when closed.

## Styles

`src/index.css` defines the shared tokens, fonts and focus styles. The homepage,
case studies, Signal collection and standalone demos load their own styles from their
entry modules. Keep component styles with the components that import them.
Use `--portfolio-header-height` for section offsets and preserve reduced motion.

## Initial HTML and search metadata

`index.html` includes native navigation, work, résumé and contact links until
Signal initializes. Saved links and generated case pages use
`saved/index.html` for their initial HTML. The case builder replaces the
summary with the appropriate reader before writing the page.

The HTML head owns canonical, social and structured profile metadata. Employer
information is omitted from the structured profile and excluded from snippets with
`data-nosnippet` in initial and rendered content.

At build time, `scripts/case-previews.ts` generates a static page for each case
study at `/cases/<slug>/`. [The sitemap](../public/sitemap.xml) lists these pages,
the homepage, the Signal gallery, the creative studio and the dinner table. Keep
[robots.txt](../public/robots.txt), the sitemap and canonical URLs consistent
with `https://www.aidenjang.com/`.

`public/` assets are copied to `dist/` by Vite. Vercel serves the built static site;
GitHub Actions runs verification and does not deploy. `vercel.json` sets immutable
caching for fingerprinted `/assets/` files. The build also emits the unversioned icon and legacy share image
URLs through [public aliases](../scripts/public-aliases.ts). See
[analytics coverage](analytics.md) for the entries that mount Vercel telemetry.

## Validation

[Quality checks](quality.md) covers automated checks, browser tests and deployment.

## Adding a car

Add the compressed model to `public/models/`, a matching JPEG preview to
`public/cars/`, and append a specification to the stable registry in `src/cars.ts`.
Put attribution in `src/data/carCredits.json`. Append new car IDs without
reordering existing ones so saved links still resolve.

The [standalone collection](../src/garagePage/collection.ts) controls the
picker and previous/next order on `/garage/`. Keep `displayNames` aligned
with the registry. Supply the blue, night and studio thumbnails under
`public/showroom/collection/` for each visible ID. Removing an ID from
`collection` retires its picker entry while preserving shared URLs.
`GARAGE_INDICES` controls the classic showroom, including its shortcuts,
commands and randomization. The three featured cars on Signal are a separate choice.

Check framing, paint detection, disposal,
loading failure and attribution before committing. Verify both the publisher license
and any credited upstream sources using [the model license review](model-licenses.md).
Preserve embedded attribution, original material names, paint detection, source
mesh detail, normals and texture pixels when optimizing. Compare rendered desktop
and phone views; compressed file size alone does not establish visual fidelity.
