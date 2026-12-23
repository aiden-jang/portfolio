// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { watchRoomCover } from './roomCover';

test('the desk allows a warm frame, pauses the room and releases it before a reverse flight', async () => {
  const root = document.createElement('main');
  root.innerHTML =
    '<div class="studio-route" data-mode="desk"></div><div class="meal-story"></div>';
  const [lane, dinner] = root.children;
  const flag = { current: false };
  const cover = watchRoomCover(lane, flag);
  expect(flag.current).toBe(false);
  cover.painted();
  expect(flag.current).toBe(true);
  lane.setAttribute('data-mode', 'flight');
  await Promise.resolve();
  expect(flag.current).toBe(false);
  lane.setAttribute('data-mode', 'room');
  dinner.setAttribute('data-cut', 'open');
  await Promise.resolve();
  expect(flag.current).toBe(true);
  dinner.setAttribute('data-cut', 'waiting');
  await Promise.resolve();
  expect(flag.current).toBe(false);
  lane.setAttribute('data-mode', 'desk');
  await Promise.resolve();
  expect(flag.current).toBe(true);
  cover.reset();
  expect(flag.current).toBe(false);
  cover.painted();
  expect(flag.current).toBe(true);
  cover.dispose();
  expect(flag.current).toBe(false);
});
