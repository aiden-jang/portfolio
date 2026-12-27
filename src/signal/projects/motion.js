const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const timing = 'cubic-bezier(.3,.74,.21,1)';
function carry(node, anchor, rect, scale, delay = 0) {
  if (
    !rect ||
    (!rect.left && !rect.top && !rect.width) ||
    rect.bottom < 0 ||
    rect.top > innerHeight
  )
    return;
  const dest = anchor.getBoundingClientRect(),
    frame = node.getBoundingClientRect();
  const x = dest.left + dest.width / 2,
    y = dest.top + dest.height / 2;
  const dx = rect.left + rect.width / 2 - x,
    dy = rect.top + rect.height / 2 - y;
  const origin = x - frame.left + 'px ' + (y - frame.top) + 'px';
  const orbit =
    node.classList.contains('project-map') &&
    innerWidth > 860 &&
    CSS.supports('translate', '0 10px') &&
    dy > 0;
  if (orbit)
    node.animate([{ translate: '0 ' + dy + 'px' }, { translate: '0 0px' }], {
      duration: 820,
      easing: 'cubic-bezier(.44,.055,.29,1)',
    });
  node.animate(
    [
      {
        transform: 'translate3d(' + dx + 'px,' + (orbit ? 0 : dy) + 'px,0) scale(' + scale + ')',
        transformOrigin: origin,
      },
      { transform: 'translate3d(0,0,0) scale(1)', transformOrigin: origin },
    ],
    { duration: 820, delay, fill: 'backwards', easing: timing },
  );
}
export function enter(root, i, from) {
  const $ = (s) => root.querySelector(s),
    $$ = (s) => Array.from(root.querySelectorAll(s));
  if (reduced.matches) return;
  const visual = $(['.project-map', '.project-stage', '.project-wires'][i]);
  const easeIn = (node, start, duration, dy = 0) =>
    node.animate(
      [
        { opacity: 0, transform: 'translate3d(0,' + dy + 'px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' },
      ],
      { delay: start, duration, fill: 'backwards', easing: timing },
    );
  if (from) {
    $('.project-sky').animate([{ opacity: 0.42 }, { opacity: 1 }], {
      duration: 610,
      easing: 'ease-out',
    });
    const title = $('h1');
    if (from.title?.width)
      carry(
        title,
        title,
        from.title,
        Math.max(0.46, Math.min(1.62, from.title.width / title.getBoundingClientRect().width)),
      );
    carry(
      visual,
      $('[data-anchor]'),
      from.marker,
      [
        innerWidth > 860 ? 0.89 : 0.95,
        Math.min(1.68, Math.max(0.74, (from.stage?.width || 550) / visual.offsetWidth)),
        innerWidth > 860 ? 0.89 : 0.8,
      ][i],
    );
    if (i === 2) easeIn($('.project-socket span'), 230, 410, 3);
    if (i === 0) {
      const earth = $('.project-horizon');
      earth.animate(
        [
          { transform: 'translate(-53.3%,-22%) rotate(-3deg)' },
          {
            transform:
              'translate(-53.3%,-22%) rotate(' +
              getComputedStyle(earth).getPropertyValue('--rot').trim() +
              ')',
          },
        ],
        { duration: 850, easing: timing },
      );
      $('.project-probe').animate(
        [{ clipPath: 'inset(0 -150px 110% -160px)' }, { clipPath: 'inset(0 -150px -40px -160px)' }],
        { duration: 655, delay: 180, easing: timing, fill: 'backwards' },
      );
      easeIn($('.project-place'), 190, 500, 4);
    }
    for (const n of $$(
      '.project-bar,.project-title .project-label,.project-title p,.project-controls,.project-foot',
    ))
      easeIn(n, n.matches('.project-title p') ? 285 : 160, 455, 10);
  } else if (root instanceof HTMLDialogElement) {
    for (const n of $$('.project-title,.project-controls,.project-foot')) easeIn(n, 0, 485, 9);
    visual.animate(
      [
        { transform: 'scale(.974)', opacity: 0.56 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 740, easing: timing },
    );
  }
}
export function startPosition(i) {
  const rect = (s) => document.querySelector(s)?.getBoundingClientRect();
  const title = document.querySelector(['#meanTitle', '#iodTitle', '.metric h2'][i]);
  if (!title) return null;
  const range = document.createRange();
  range.selectNodeContents(title);
  let marker = rect(
    ['.orbit .planet > i:nth-child(4)', '.source .editor .inkAnchor', '.metric .stream circle'][i],
  );
  if (i === 1 && !marker?.left) marker = rect('.source .editor mark');
  return { title: range.getBoundingClientRect(), marker, stage: rect('.source .editor') };
}
