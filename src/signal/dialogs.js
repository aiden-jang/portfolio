import { initialStory, reduced } from './opening.js';
import { enterRoom, exitRoom, pauseForLayer } from './cinema.js';
import { readStory, closeStory } from './stories.js';
export function dialogs(navigate, queue) {
  const q = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s)),
    menu = q('#menu'),
    menuKey = q('.menuKey');
  let layer = null,
    origin = null,
    leaving = false;
  function animateMenu(open) {
    const frames = [
      { opacity: 0, translate: '0 -14px' },
      { opacity: 1, translate: '0 0' },
    ];
    if (open) {
      menu.showModal();
      menuKey.setAttribute('aria-expanded', 'true');
      pauseForLayer(true);
      if (!reduced.matches)
        all('#menu div>*').forEach((el, i) =>
          el.animate(frames, {
            duration: 380,
            delay: 50 + i * 40,
            fill: 'both',
            easing: 'ease-out',
          }),
        );
    }
    return menu.animate(open ? frames : frames.reverse(), { duration: reduced.matches ? 0 : 215 })
      .finished;
  }
  async function hideMenu() {
    if (!menu.open) return;
    await animateMenu(false);
    menu.close();
    menuKey.setAttribute('aria-expanded', 'false');
    pauseForLayer(false);
  }
  menuKey.onclick = () => animateMenu(true);
  q('.menuClose').onclick = hideMenu;
  menu.oncancel = (e) => {
    e.preventDefault();
    hideMenu();
  };
  q('.credit').onclick = () => q('#credits').showModal();
  async function show(key, el, push = true) {
    if (layer || leaving) return;
    origin = { el, y: window.scrollY };
    if (key === 'garage') {
      if (!(await enterRoom())) return;
    } else {
      pauseForLayer(true);
      readStory(key);
    }
    layer = key;
    if (push) history.pushState({ key }, '', '#' + key);
  }
  async function dismiss() {
    if (!layer || leaving) return;
    leaving = true;
    if (layer === 'garage') await exitRoom();
    else await closeStory();
    origin.el.focus({ preventScroll: true });
    window.scrollTo(0, origin.y);
    pauseForLayer(false);
    layer = null;
    leaving = false;
    queue();
  }
  function back() {
    if (!leaving && layer) history.back();
  }
  for (const dialog of all('#story,#viewer'))
    dialog.oncancel = (e) => {
      e.preventDefault();
      back();
    };
  window.addEventListener('popstate', (e) => {
    const key = e.state?.key;
    if (!key) dismiss();
    else if (!layer)
      show(key, key === 'garage' ? q('#inspect') : q('[data-story="' + key + '"]'), false);
  });
  if (initialStory) {
    history.replaceState(null, '', location.pathname + location.search);
    const origin =
      initialStory === 'garage' ? q('#inspect') : q('[data-story="' + initialStory + '"]');
    show(initialStory, origin);
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) {
      if (menu.open) await hideMenu();
      navigate(b.dataset.go);
    } else if (b.hasAttribute('data-return')) back();
    else if (b.id === 'inspect') show('garage', b);
    else if (b.dataset.story) show(b.dataset.story, b);
    else if (b.hasAttribute('data-undo')) {
      queue();
      const undo = !b.closest('.editor').classList.contains('restored');
      all('.editor').forEach((editor) => {
        editor.classList.toggle('restored', undo);
        editor.querySelector('.status span').textContent = undo
          ? 'Agent notified · edit_reverted'
          : 'Recorded edit';
        if (!reduced.matches)
          editor.querySelector('.editrow').animate(
            [
              { opacity: 0.5, translate: '0 2px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 330, easing: 'ease-out' },
          );
        editor.querySelector('.edt').textContent = undo ? 'Restored' : 'Agent edit';
        editor.querySelector('.undo').textContent = undo ? '↷  Redo edit' : '↶  Undo edit';
      });
    }
  });
}
