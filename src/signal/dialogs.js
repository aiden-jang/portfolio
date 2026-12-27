import { initialStory, projectReturn, reduced } from './opening.js';
import './collection.js';
import { pauseForLayer } from './cinema.js';
import { prepareStory, readStory, closeStory } from './stories.js';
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
  let attempt = 0;
  async function show(key, el, push = true, initial = null) {
    if (!el || layer || leaving) return;
    const generation = ++attempt;
    el.setAttribute('aria-busy', 'true');
    await prepareStory();
    el.removeAttribute('aria-busy');
    if (generation !== attempt || layer || leaving || menu.open) return;
    origin = { el, y: window.scrollY };
    pauseForLayer(true);
    layer = key;
    if (push) {
      const target = new URL('/work/' + key + '/', location.origin);
      if (initial) target.search = new URL(initial).search;
      history.pushState({ key }, '', target);
    }
    readStory(key, push && !initial);
  }
  async function dismiss() {
    attempt++;
    if (!layer || leaving) return;
    leaving = true;
    await closeStory();
    origin.el.focus({ preventScroll: true });
    window.scrollTo(0, origin.y);
    pauseForLayer(false);
    layer = null;
    leaving = false;
    queue();
    const forward = history.state?.key;
    if (forward) show(forward, q('[data-story="' + forward + '"]'), false);
  }
  function back() {
    if (!leaving && layer) history.back();
  }
  q('#story').oncancel = (e) => {
    e.preventDefault();
    back();
  };
  window.addEventListener('popstate', (e) => {
    const key = e.state?.key;
    if (!key) dismiss();
    else if (!layer) show(key, q('[data-story="' + key + '"]'), false);
  });
  if (projectReturn) {
    const state = { ...history.state };
    delete state.projectReturn;
    history.replaceState(state, '');
    requestAnimationFrame(() => {
      if (projectReturn.selected && projectReturn.key === 'meanwhile')
        q('[data-report="1"]').click();
      if (projectReturn.selected && projectReturn.key === 'iodine')
        q('.source [data-undo]').click();
      q('[data-story="' + projectReturn.key + '"]')?.focus({ preventScroll: true });
    });
  }
  if (initialStory) {
    const initial = location.href;
    const base = new URL(initial);
    base.hash = '';
    for (const field of ['agency', 'edit', 'mode']) base.searchParams.delete(field);
    history.replaceState(null, '', base);
    const origin = q('[data-story="' + initialStory + '"]');
    show(initialStory, origin, true, initial);
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) {
      if (menu.open) await hideMenu();
      navigate(b.dataset.go);
    } else if (b.hasAttribute('data-return')) back();
    else if (b.dataset.story) show(b.dataset.story, b);
    else if (b.hasAttribute('data-undo')) {
      queue();
      const undo = !b.closest('.editor').classList.contains('restored');
      all('.editor').forEach((editor) => {
        editor.classList.toggle('restored', undo);
        editor.querySelector('.status span').textContent = undo
          ? 'Agent notified · edit_reverted'
          : '';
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
