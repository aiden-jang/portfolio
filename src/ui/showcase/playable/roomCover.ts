// Keep a current wall measurement for takeoff even when the desk hides the canvas.
export function watchRoomCover(lane: Element, flag: { current: boolean }) {
  const sibling = lane.nextElementSibling;
  const dinner = sibling?.matches('.meal-story') ? sibling : null;
  let ready = false;
  function update() {
    flag.current =
      ready &&
      (lane.getAttribute('data-mode') === 'desk' || dinner?.getAttribute('data-cut') === 'open');
  }
  const observer = new MutationObserver(update);
  observer.observe(lane, { attributeFilter: ['data-mode'] });
  if (dinner) observer.observe(dinner, { attributeFilter: ['data-cut'] });
  return {
    painted() {
      if (ready) return;
      ready = true;
      update();
    },
    reset() {
      ready = flag.current = false;
    },
    dispose() {
      observer.disconnect();
      flag.current = false;
    },
  };
}
