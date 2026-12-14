import type { Order } from '../../work/dinner/order';

const pending = 'portfolio:dinner-order';

// The portfolio deliberately omits the Referer header. Pass a meal to just the next matching entry.
export function sendDinner(path: string, order: Order) {
  try {
    sessionStorage.setItem(pending, JSON.stringify({ path, order }));
  } catch {
    // Back still restores the order from the dinner history entry.
  }
}

export function receiveDinner() {
  try {
    const ticket = sessionStorage.getItem(pending);
    if (!ticket) return;
    sessionStorage.removeItem(pending);
    const { path, order } = JSON.parse(ticket);
    if (path === location.pathname && !history.state?.dinnerOrder) {
      history.replaceState({ ...history.state, dinnerOrder: order }, '');
    }
  } catch {
    // Ignore expired or unavailable tab data.
  }
}
