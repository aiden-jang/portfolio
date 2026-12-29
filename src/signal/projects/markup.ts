import { kamchatkaExample as quake, depthGap } from '../../data/kamchatkaExample';
import { resumeHref } from '../../data/contact';
import { reportTable } from './reports';

const icon = (d: string, sz = 22) =>
  `<svg aria-hidden="true" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const go = icon('M2 12h20m-8-8 8 8-8 8'),
  ext = icon('M5 19 19 5m-12 0h12v12', 16),
  down = icon('M12 2v19m-7-7 7 7 7-7', 18),
  back = icon('M22 12H2m8 8-8-8 8-8', 17),
  undo = icon('M4 4v7h7M4 11l4-4a8 8 0 1 1-.8 11', 19),
  grid =
    '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 17 17" fill="currentColor"><path d="M0 0h7v7H0zM10 0h7v7h-7zM0 10h7v7H0zM10 10h7v7h-7z"/></svg>';
export const ids = ['meanwhile', 'iodine', 'request-batching'],
  names = ['meanwhile.', 'Iodine', 'Ad Slot Details'];
const href = (i: number) => '/work/' + ids[i] + '/';
const entry = (i: number) => ['/?start=work', '/?start=iodine', '/#experience'][i];
const globe = 'https://meanwhile.aidenjang.com',
  commits = 'https://github.com/hyunwookshin/iodine/commits/main/?author=aiden-jang',
  snapshot =
    'https://github.com/aiden-jang/iodine/blob/60e7bbf/server/src/services/editSnapshots.ts';
const link = (url: string, txt: string) =>
  `<a href="${url}" rel="noopener noreferrer" target="_blank">${txt} ${ext}</a>`;
const dot = '<span class="project-dot">.</span>';
const count = '120<span aria-hidden="true" class="project-arrow" data-arrow="right"></span>1';
const label = [
  'Personal project',
  'Open-source contribution',
  'Zeta Global &nbsp;/&nbsp; Ad Slot Details',
];
const headlines = ['meanwhile' + dot, 'Iodine', count];
export const decks = [
  'A live globe that matches earthquake reports across agencies.',
  'Undo an AI code edit and let the agent know what changed.',
  'One API call fetches every line item in an ad slot.',
];
function vignette(i: number) {
  return [
    '<div class="project-horizon"><div></div><i></i></div>',
    '<div class="project-sample"><span>export function</span> greeting(<br>&nbsp;&nbsp;name: <span>string</span><br>) {<br>&nbsp;&nbsp;<span>return</span> <b>&#96;Hello, </b>&#36;{name<em>.trim()</em>}<b>.&#96;</b>;<br>}</div>',
    '<canvas class="project-tail" width="1200" height="760"></canvas>',
  ][i];
}
const followUp = ['Matching rules', 'Command approvals', 'Inside the endpoint'];
const scrollText = ['How matching works', 'How Undo works', 'Inside the API'];
function header(i: number) {
  return `<header class="project-bar">
    <a class="project-return" href="${entry(i)}">${back} ${i === 2 ? 'Experience' : 'Portfolio'}</a>
    <a class="all-work" href="/#projects">All projects ${grid}</a>
 </header>`;
}
function visual(i: number, poster: string) {
  if (i === 0)
    return `<div class="project-map" aria-hidden="true">
   <div class="project-horizon"><div></div></div>
   <div class="project-origin"><div class="project-pin" data-anchor><i></i></div><div class="project-place">Kamchatka <span>M5.8</span></div>
   <div class="project-probe" style="--a:${(quake.sources[0].depthKm / 80) * 100}%;--b:${(quake.sources[1].depthKm / 80) * 100}%">
    <span class="project-ticks"></span>
    <div class="project-stem"></div>
    <div class="project-reading project-a"><b>USGS</b><span>${quake.sources[0].depthKm.toFixed(1)} km</span></div><div class="project-reading project-b"><b>EMSC</b><span>${quake.sources[1].depthKm.toFixed(1)} km</span></div>
    <span class="project-gap"><span>${depthGap} km</span></span><i class="project-float"></i></div>
   </div></div>`;
  if (i === 1)
    return `<div class="project-stage">
   <div class="project-editor"><div class="project-file"><span>TS</span>src/greeting.ts <span class="project-status">Agent edit</span></div>
    <div class="project-code" role="group" aria-label="Recorded edit in greeting.ts"><div><b>export function</b> greeting(</div><div>&nbsp; name: <b>string</b></div><div>) {</div><div>&nbsp; <b>return</b> <u>&#96;Hello, </u>&#36;{name<span class="project-anchor" data-anchor></span><mark>.trim()</mark>}<u>.&#96;</u>;</div><div>}</div></div>
    <div class="project-agent"><span class="project-indicator"></span><span class="project-feedback" role="status">Snapshot saved</span></div></div></div>`;
  return `<div class="project-wires" aria-hidden="true"><div class="project-flow">${poster}
   <canvas class="project-loose" width="1500" height="960"></canvas><canvas class="project-one" width="1500" height="960"></canvas>
   <div class="project-socket" data-anchor><span>Ad slot</span></div>
   <i class="project-travel"></i>
  </div><div class="project-meter"><span></span></div></div>`;
}
function action(i: number) {
  if (!i)
    return `<div class="project-depth" role="group" aria-label="Select a report to highlight its estimated depth">
  <button type="button" data-source="0" aria-pressed="true" disabled><span>USGS</span> ${quake.sources[0].depthKm.toFixed(1)} <small>km</small></button>
  <button type="button" data-source="1" aria-pressed="false" disabled><span>EMSC</span> ${quake.sources[1].depthKm.toFixed(1)} <small>km</small></button>
  <span class="project-sr" role="status"></span></div>`;
  return `<button type="button" class="project-do" disabled><span>${i === 1 ? 'Undo edit' : 'Batch requests'}</span>${i === 1 ? undo : go}</button>${i === 2 ? '<span class="project-sr" role="status"></span>' : ''}`;
}
function footLink(i: number) {
  if (i === 0) return link(globe, 'Live globe');
  if (i === 1) return link(commits, 'View commits');
  return link(resumeHref, 'Résumé');
}
function hero(i: number, poster: string) {
  return `<section class="project-hero">
   <div class="project-sky"><canvas class="project-stars" aria-hidden="true"></canvas></div>
   ${header(i)}
   <div class="project-cinema">
    <div class="project-title"><div class="project-label"${i === 2 ? ' data-nosnippet' : ''}>${label[i]}</div><h1 id="storyTitle" tabindex="-1"${i === 2 ? ' aria-label="120 requests to one"' : ''}>${headlines[i]}</h1><p>${decks[i]}</p></div>
    ${visual(i, poster)}
    <div class="project-controls">${action(i)}</div>
   </div>
   <div class="project-foot"><a href="#method" class="project-scroll">${down} ${scrollText[i]}</a>${footLink(i)}</div>
 </section>`;
}
function detail(title: string, inner: string) {
  return `<details><summary>${title}<span aria-hidden="true"></span></summary>${inner}</details>`;
}
function evidence(i: number) {
  const quote = [
    [
      `Off Kamchatka &nbsp; / &nbsp; ${quake.date}`,
      'One quake.<br><em>Two depths.</em>',
      `The reported epicenters are ${quake.difference.kilometres} km apart and the origin times differ by ${quake.difference.seconds} seconds. One marker preserves both depth estimates.`,
      detail(
        'How the feeds stay in sync',
        `<p>The globe polls USGS and receives EMSC updates over a WebSocket. If the socket drops, USGS updates continue. The globe shows which feeds are available and waits a little longer between retries.</p>`,
      ),
      link(globe, 'Explore the globe') + link(quake.report, 'USGS report'),
    ],
    [
      'Iodine &nbsp; / &nbsp; Agent edits',
      'When two edits<br><em>overlap.</em>',
      'If the developer edits the same file, Iodine warns them before restoring the earlier snapshot. They can keep their changes or restore the file.',
      detail(
        'How does the agent find out?',
        `<p>Undo restores a snapshot from before the AI edit. An <code>edit_reverted</code> message tells the agent to read the file again.</p>`,
      ),
      link(snapshot, 'Snapshot code') + link(commits, 'View commits'),
    ],
    [
      'Ad Slot Details &nbsp; / &nbsp; Zeta Global',
      'One request.<br><em>All the line items.</em>',
      'Ad Slot Details went from about 60 seconds to 2 seconds. A Django REST endpoint now returns the linked line items together.',
      detail(
        'What the numbers measure',
        `<p>The example uses a slot with 120 line items. Each used to trigger a separate browser request. The timing covers the entire page load.</p>`,
      ),
      '<span class="project-tech">React &nbsp; · &nbsp; TypeScript &nbsp; · &nbsp; Django REST &nbsp; · &nbsp; PostgreSQL</span>',
    ],
  ][i];
  let proof;
  if (i === 0) proof = reportTable();
  if (i === 1)
    proof = `<figure class="project-camera"><a target="_blank" rel="noopener" href="/projects/iodine.png" aria-label="Enlarge the Iodine editor screenshot"><img src="/projects/iodine.png" alt="Iodine with the file, agent conversation and terminal open" width="1920" height="934" loading="lazy"></a><figcaption>Inside Iodine ${link('/projects/iodine.png', 'Enlarge')}</figcaption></figure>`;
  if (i === 2)
    proof = `<div class="project-requests"><div class="project-loghead">A large slot &nbsp; / &nbsp; Example</div>
  <div><span>Before</span><strong>120 <b>requests</b></strong></div><div class="project-cells" aria-hidden="true">${'<i></i>'.repeat(120)}</div>
  <div><span>After</span><strong>1 <b>request</b></strong></div><div class="project-united"></div>
 </div>`;
  return `<section id="method" tabindex="-1" class="project-method">
  <div class="project-content">
   <div class="project-prose"><div class="project-label"${i === 2 ? ' data-nosnippet' : ''}>${quote[0]}</div>
   <h2>${quote[1]}</h2><p>${quote[2]}</p>${quote[3]}<div class="project-links">${quote[4]}<a class="project-full" href="/cases/${ids[i]}/">${followUp[i]} ${go}</a></div></div>
   <div class="project-proof">${proof}</div>
  </div>
  ${!i ? '<figure class="project-screen"><a href="/projects/meanwhile.jpg" target="_blank" rel="noopener" aria-label="Enlarge the globe screenshot"><img loading="lazy" width="1440" height="721" src="/projects/meanwhile.jpg" alt="Earthquake and aurora layers on the Meanwhile globe"></a><figcaption>Shared links preserve the view, filters and pinned event. ' + link('/projects/meanwhile.jpg', 'Enlarge') + '</figcaption></figure>' : ''}
 </section>`;
}
function end(i: number) {
  const j = (i + 1) % 3;
  return `<footer class="project-bottom"><a href="${href(j)}" class="project-next next-${ids[j]}"><div class="project-mini" aria-hidden="true">${vignette(j)}</div>
   <span>Next project</span><strong>${names[j]} ${go}</strong></a>
   <div class="project-endbar"><a class="project-return" href="${entry(i)}">${back} ${i === 2 ? 'Experience' : 'Portfolio'}</a><a href="/#contact" class="project-contact">Contact Aiden ${ext}</a></div></footer>`;
}
export function projectMarkup(i: number, poster = '') {
  return hero(i, poster) + evidence(i) + end(i);
}
