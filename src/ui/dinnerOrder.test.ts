// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { receiveDinner, sendDinner } from './dinnerVisit';
import { initialOrder, newOrder, saveOrder } from '../../work/dinner/order';

afterEach(() => {
  history.replaceState(null, '', '/');
  sessionStorage.clear();
  vi.restoreAllMocks();
});

it('preserves the dish, custom split, Favorite and Work origin in the current history entry', () => {
  const order = { ...newOrder('tacos'), share: 13, favorite: true };
  const origin = { row: 'demo-wherever', depth: 1 };
  history.replaceState({ workOrigin: origin }, '', '/work/dinner/#project-worth');
  saveOrder(order, document.createElement('a'));
  expect(initialOrder()).toEqual(order);
  expect(history.state.workOrigin).toEqual(origin);
  expect(history.state.workIndexPlace.row).toBe('dinner');
  expect(location.hash).toBe('#project-worth');
});

it('refuses shares outside the selected dinner or between whole dollars', () => {
  for (const share of [-1, 37, Number.NaN, 12.5]) {
    history.replaceState({ dinnerOrder: { dish: 'tacos', favorite: true, share } }, '');
    expect(initialOrder()).toEqual({ dish: 'tacos', share: 18, favorite: false });
  }
});

it('resumes the meal via its project notes but starts fresh for unrelated project visits', () => {
  const order = { ...newOrder('tacos'), share: 8, favorite: true };
  history.replaceState(null, '', '/work/dinner/#project-worth');
  const notes = document.createElement('a');
  notes.href = '/cases/worth/';
  saveOrder(order, notes);
  history.replaceState(null, '', '/cases/worth/');
  receiveDinner();
  expect(history.state.dinnerOrder).toEqual(order);
  sendDinner('/work/dinner/', history.state.dinnerOrder);
  history.replaceState(null, '', '/work/dinner/#project-worth');
  receiveDinner();
  expect(initialOrder()).toEqual(order);
  saveOrder(order, notes);
  history.replaceState(null, '', '/cases/iguess/');
  receiveDinner();
  expect(history.state?.dinnerOrder).toBeUndefined();
  history.replaceState(null, '', '/work/dinner/#project-worth');
  receiveDinner();
  expect(initialOrder()).toEqual(newOrder());
});

it('restores the prior order from history when tab storage is unavailable', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('blocked');
  });
  const order = { ...newOrder(), share: 0, favorite: true };
  saveOrder(order, document.createElement('a'));
  expect(initialOrder()).toEqual(order);
});
