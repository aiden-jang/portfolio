# Project interactions

## Globe

The featured still marks an August 2026 Kamchatka earthquake from real USGS and EMSC
readings recorded in the meanwhile. reconciliation fixture. Compare the Kamchatka
reports shows both depths without WebGL. Selecting an agency carries that reading
into the shareable case study. Back returns to the globe and the comparison control.
The still and interactive globe use NASA Earth Observatory’s [Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/)
terrain and [Black Marble](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/)
night lights from meanwhile. Coastlines and tectonic boundaries remain visible.
If the texture requests fail, the interactive globe uses the Natural Earth surface.
The app’s [recorded agency reports](https://github.com/aiden-jang/meanwhile/blob/main/src/sources/fixtures/one-quake-both-feeds.json)
include the source IDs, original precision and measured separation.

As Featured work comes into view, the still gives way to a slow orbit from the
same camera position. Pause, drag, arrow keys and event selection stop the
automatic orbit. The opening orbit has time to play before the camera follows
scroll into the Kamchatka reading. Done restores the still. Vertical swipes and the mouse wheel
scroll the page. The renderer pauses offscreen, behind a dialog and in a hidden
tab. Reduced motion keeps the still until the visitor chooses Explore globe and
turns off both automatic rotation and coasting.

The public assets contain all data needed by the embedded globe.
The [USGS snapshot](../public/projects/atlas-events.json) contains 600 recorded
earthquake reports through 17 November 2026. The featured Kamchatka event uses
the reconciliation fixture above. Event links carry a selected USGS ID and camera
to the live app. Older events can age out of its catalogue.

The wider scene layers [NOAA GFS wind](../public/projects/atlas-wind.json) valid
6 November 2026 at 12:00 UTC and [RainViewer](https://www.rainviewer.com/) radar
recorded 24 November 2026 at 01:10 UTC. The layers come from separate dates and
recede as the globe focuses on Kamchatka and reveals both recorded depths beside its marker.

The day–night boundary, stars and aurora use the same recorded sky time,
17 November 2026 at 23:00 UTC. The aurora is a 2° grid sampled from a saved NOAA
SWPC OVATION forecast. The stationary stars are projections of the Yale Bright
Star Catalogue from the table bundled with the meanwhile. observatory.

The geography asset from meanwhile. includes the Natural Earth land mesh,
coastlines, tectonic boundaries and graticule. The layout of its compressed
arrays is in `src/data/globeGeometry.json`. The loader supports hosts that
automatically decompress gzip and hosts serving the stored bytes. The
renderer uses the portfolio's Three.js dependency and disposes of its context,
observers, input listeners, textures and materials when closed.

Sources: [meanwhile. geography](https://github.com/aiden-jang/meanwhile/tree/b61b661/src),
[star catalogue](https://github.com/aiden-jang/meanwhile/blob/main/src/geo/stars.json),
and [NOAA SWPC aurora forecast](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast).

## Project scenes

Iodine loops the agent edit and restored line in the same editor frame while visible.
Using Undo edit takes control of the demo. The case study includes the screen recording and restores the
source frame, scroll position, and focus on Back. Reduced motion shows the result
immediately and keeps the recording on demand.

The studio uses the mrrp renderer for Bean’s room. To rebuild the checked-in
renderer, run `node scripts/vendor-mrrp.mjs /path/to/mrrp` with a clean checkout of
[the pinned revision](https://github.com/aiden-jang/mrrp/tree/23fb567d2a430db8eda47ff4011abccd8030ae5a).
The script applies the [room patch](../scripts/patches/mrrp-room.patch) to a temporary copy.
The original [MIT license](../public/projects/mrrp-license.txt) ships with the renderer.

`Duet` connects the iguess drawing to Bean’s room. `DinnerTable` links the
restaurant choice, bill split and rating. The standalone studio and dinner demos
have their own entry points under `work/`.

Engineering work links to individual cases. Pointer and keyboard selection update
the preview. On narrow or touch screens, the adjacent button opens a summary
without following the link. A case opened through search returns to the same query.
Direct case links keep their own route and an exit to Experience.

The request-batching diagram gathers 120 marks into one moving pulse as the visitor
scrolls, including in short windows. After a fast landing, the marks merge once the diagram
is in view. With reduced motion, it shows the single batched request immediately.
The case lets the reader switch between the individual requests and the batch.
It illustrates request counts without simulating elapsed time.

The bloomnote garden reveals its three blooms once, then holds the view from the
[recipient capture](../public/projects/bloomnote-garden.jpg). Selecting a flower
shows its meaning. The screenshot viewer includes the garden and the full note.
The platform gallery shows the account hub and signed-in worth archive from the same
local test session, with the test email masked.

## F40 artwork

The rear-wing sequence in `wing-art/` uses the Ferrari F40 by
[vecarz](https://sketchfab.com/3d-models/ee082e412b0a4b2090e8492117841e95),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The portfolio renders the car from a fixed angle with varying paint and lighting.
See [model licenses](model-licenses.md) for source credits and adaptations.
