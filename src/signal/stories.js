// The two examples reproduce the project's recorded reports and local undo fixture.
const cases = {
  meanwhile: {
    source: '.orbit .planet i:nth-child(4)',
    kind: 'Personal project',
    title: 'meanwhile<span>.</span>',
    intro:
      'I built a globe for tracking natural events. The hard part was deciding when two reports described the same earthquake.',
    link: 'https://meanwhile.aidenjang.com',
    action: 'Open the live globe',
    image: [
      '/projects/meanwhile.jpg',
      1440,
      721,
      'Earthquakes and the aurora on the globe, with the layer controls open',
    ],
    notes: [
      [
        'Off Kamchatka',
        'On August 17, 2026, two agencies reported a magnitude 5.8 quake. Their epicenters were 6.48 km apart and their origin times differed by 1.55 seconds. Their depth estimates differed by 16.3 km.',
      ],
      [
        'Finding a match',
        'I poll USGS and receive EMSC updates over a WebSocket. The agencies use different IDs, so I compare time, distance and magnitude. Nearby earthquakes can be hard to tell apart. I keep both reports and their original scales on the marker so anyone can judge the match.',
      ],
      [
        'When a feed drops',
        'If EMSC disconnects, the globe shows which feeds are available. It retries the socket at increasing intervals while USGS polling continues.',
      ],
      [
        'Sharing the view',
        'I put the camera position, filters and pinned event in the URL. Someone opening the link can inspect the same quake from the same angle.',
      ],
    ],
  },
  iodine: {
    source: '.source .editor mark',
    kind: 'Open-source contribution',
    title: 'Iodine',
    intro:
      'I added undo for agent edits to this open-source code editor. Restoring the file was half the job. The agent also needed to know the edit was gone.',
    link: 'https://github.com/hyunwookshin/iodine/commits/main/?author=aiden-jang',
    action: 'View my commits',
    image: [
      '/projects/iodine.png',
      1920,
      934,
      'The Iodine editor with code, the agent conversation and the terminal',
    ],
    notes: [
      [
        'The saved version',
        'I added a snapshot before the agent changes a file. Undo restores that version. If you’ve made your own changes since the snapshot, the editor warns you before restoring it.',
      ],
      [
        'After undo',
        'In this recorded example, the agent added .trim() to a greeting. Undo removes it and sends an edit_reverted event to the conversation. The next time the agent works on the file, it has a reason to read it again.',
      ],
      [
        'Terminal approvals',
        'I also worked on reusable command approvals. Similarity checks run locally and stay within the commands and paths you approved. You can review and revoke the rules you’ve saved.',
      ],
    ],
  },
  'request-batching': {
    source: '.metric h2',
    kind: 'Zeta Global',
    title: 'One request<span>.</span>',
    intro:
      'A large ad slot took about 120 API calls to open. I changed how the page collects its line items.',
    link: '/cases/request-batching/',
    action: 'View the comparison',
    notes: [
      [
        'The bottleneck',
        'Opening an ad slot made the browser fetch each linked line item separately. A larger slot meant more round trips before the page could show all its details.',
      ],
      [
        'Moving the join',
        'I built a batched endpoint in Django REST Framework. The API joins the records and sends the React page all the linked line items together.',
      ],
      [
        'The result',
        'The browser now makes a single request for the line items, even on the large slot that used to take about 120.',
      ],
    ],
  },
};

const reader = document.querySelector('#story');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.68,.22,1)';
let origin, hero;
function artwork(data) {
  if (data.image) {
    const [src, w, h, alt] = data.image;
    return `<a class="fullScreen" href="${src}" target="_blank" rel="noopener">
      <img alt="${alt}" src="${src}" width="${w}" height="${h}">
      <span>Open full screenshot ↗</span></a>`;
  }
  const traces = Array.from({ length: 120 }, (_, i) => {
    const y = 12 + (216 * i) / 119;
    return `<path pathLength="1" opacity="${0.21 + 0.37 * Math.sin(i * 0.097) ** 2}" d="M0 ${y} C 152 ${y} 211 120 396 120"/>`;
  }).join('');
  return `<figure class="requestFlow"><div><strong>~120</strong><b>1</b></div>
    <svg viewBox="0 0 580 240" aria-hidden="true" fill="none" stroke="currentColor">
      ${traces}<path pathLength="1" d="M396 120H573" stroke-width="2"/><circle cx="573" cy="120" r="5" fill="#ffd9c4"/>
    </svg><figcaption>API requests for a large ad slot</figcaption></figure>`;
}

function evidence(key, i) {
  if (key === 'meanwhile' && i === 0)
    return `<figure class="depthChart">
    <figcaption>Depth estimates</figcaption>
    <div>USGS <b style="--extent:68.42625%"></b><span>54.7 km</span></div>
    <div>EMSC <b style="--extent:88.75%"></b><span>71 km</span></div></figure>`;
  if (key === 'iodine' && i === 1)
    return `<figure class="revertNote">
    <figcaption>Agent feedback &nbsp; / &nbsp; src/greeting.ts</figcaption>
    <blockquote>“Do not assume the edit is still applied. Read the file again before changing it.”</blockquote>
    <a href="https://github.com/aiden-jang/iodine/blob/60e7bbf/server/src/services/editSnapshots.ts" target="_blank" rel="noopener">View snapshot code ↗</a>
    </figure>`;
  return '';
}

// The visible point leads the eye into the case. Limit the travel on a tall phone.
function connect(reverse) {
  if (!origin || !hero || still.matches) return;
  const a = origin.getBoundingClientRect(),
    b = hero.getBoundingClientRect();
  const bound = (v, d) => Math.max(-d, Math.min(v, d));
  const dx = bound(a.left + a.width / 2 - b.left - b.width / 2, b.width * 0.28);
  const dy = bound(
    a.top + a.height / 2 - b.top - b.height / 2,
    Math.min(b.height * 0.48, innerHeight * 0.15),
  );
  const frames = [
    { opacity: 0.15, transform: `translate3d(${dx}px,${dy}px,0) scale(.81)` },
    { opacity: 1, transform: 'none' },
  ];
  hero.animate(reverse ? frames.reverse() : frames, {
    duration: reverse ? 320 : 640,
    easing: ease,
  });
}
export function readStory(key) {
  const data = cases[key];
  if (!data) return;
  origin =
    document.querySelector(data.source) || document.querySelector('[data-story="' + key + '"]');
  reader.dataset.case = key;
  const cta = `<a class="line" href="${data.link}" target="_blank" rel="noopener">${data.action} <i>↗</i></a>`;
  reader.innerHTML = `
    <div class="storyBar"><button data-return autofocus>← Back</button><span>${data.kind}</span></div>
    <div class="storyHead">
      <div class="storyIntro"><h2 id="storyTitle">${data.title}</h2><p>${data.intro}</p>${cta}</div>
      <div class="storyArt">${artwork(data)}</div>
    </div>
    <div class="notes">
      ${data.notes.map(([heading, body], i) => `<article><h3>${heading}</h3><div><p>${body}</p>${evidence(key, i)}</div></article>`).join('')}
      <div class="storyFoot"><button data-return>← Back to portfolio</button>${cta}</div>
    </div>`;
  hero = reader.querySelector('.storyArt');
  reader.showModal();
  reader.scrollTop = 0;
  if (still.matches) return;
  reader.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 215 });
  connect(false);
  reader.querySelectorAll('.storyIntro,.notes,.storyBar').forEach((el) =>
    el.animate(
      [
        { opacity: 0, transform: 'translateY(13px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 475, delay: 70, fill: 'backwards', easing: ease },
    ),
  );
}

export async function closeStory() {
  if (!reader.open) return;
  if (!still.matches) {
    const up = reader.scrollTop < innerHeight * 0.37;
    if (up) connect(true);
    await reader
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: up ? 300 : 185,
        easing: 'ease-in-out',
      })
      .finished.catch(() => {});
  }
  reader.close();
}

// On larger screens each link has an adjacent proof. Keep the link as the only
// focus target and defer all imagery until the archive actually opens.
const archive = document.querySelector('#allProjects');
const desktop = matchMedia('(min-width: 940px) and (min-height: 530px)');
const originals = [
  '/projects/meanwhile-work-cover.webp',
  '/projects/iodine-work-cover.webp',
  '/projects/bloomnote-garden.jpg',
  '/projects/iguess.jpg',
  '/projects/scenes/mrrp-room-art-desktop.webp',
  '/projects/scenes/wherever-pizza.jpg',
  '/projects/owewell.jpg',
  '/projects/worth.jpg',
  '/projects/platform-hub.webp',
];
if (archive) {
  const links = Array.from(archive.querySelectorAll('a'));
  const proof = document.createElement('div');
  proof.className = 'projectProof';
  proof.setAttribute('aria-hidden', 'true');
  proof.innerHTML =
    '<div class="proofShot"></div><div class="proofLabel"><small></small><strong></strong></div><p></p>';
  archive.insertBefore(proof, links[0]);
  const shot = proof.querySelector('.proofShot');
  let current = -1,
    serial = 0;
  async function show(index) {
    if (!archive.open || !desktop.matches || current === index) return;
    current = index;
    const token = ++serial;
    const link = links[index];
    const img = new Image();
    img.alt = '';
    img.src = originals[index] || link.querySelector('img').src;
    links.forEach((item, i) => item.classList.toggle('pictured', i === index));
    try {
      await img.decode();
    } catch {
      img.src = link.querySelector('img').src;
    }
    if (token !== serial || !archive.open || !desktop.matches) return;
    shot.replaceChildren(img);
    for (const tag of ['small', 'strong', 'p']) {
      proof.querySelector(tag).textContent = link.querySelector(
        tag === 'p' ? 'span' : tag,
      ).textContent;
    }
    if (!still.matches)
      proof.animate(
        [
          { opacity: 0.45, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 285, easing: ease },
      );
  }
  links.forEach((link, index) => {
    link.addEventListener('focus', () => show(index));
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') show(index);
    });
  });
  function reset() {
    ++serial;
    current = -1;
    if (archive.open) show(Math.max(0, links.indexOf(document.activeElement)));
  }
  new MutationObserver(reset).observe(archive, { attributes: true, attributeFilter: ['open'] });
  desktop.addEventListener('change', reset);
}
