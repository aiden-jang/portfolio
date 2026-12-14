import { sendDinner } from '../../src/ui/dinnerVisit';
import { dinnerPhoto } from '../../src/ui/showcase/DinnerRating';

export const dishes = {
  pizza: {
    title: 'Pizza',
    venue: 'Pizza Kitchen',
    cost: 48,
    src: dinnerPhoto,
    alt: 'Pepperoni pizza on a wooden peel',
  },
  tacos: {
    title: 'Tacos',
    venue: 'Taco House',
    cost: 36,
    src: '/projects/wherever-tacos.jpg',
    alt: 'Soft tacos with lime, rice and beans',
  },
} as const;

export type Dish = keyof typeof dishes;
export type Order = { dish: Dish; share: number; favorite: boolean };
export function newOrder(dish: Dish = 'pizza'): Order {
  return { dish, share: dishes[dish].cost / 2, favorite: false };
}

export function initialOrder(): Order {
  const order: Order | undefined = history.state?.dinnerOrder;
  if (!order || (order.dish !== 'pizza' && order.dish !== 'tacos')) return newOrder();
  if (!Number.isInteger(order.share) || order.share < 0 || order.share > dishes[order.dish].cost)
    return newOrder(order.dish);
  return { dish: order.dish, share: order.share, favorite: order.favorite === true };
}

export function saveOrder(order: Order, notes?: HTMLAnchorElement) {
  const place = notes
    ? { workIndexPlace: { row: 'dinner', top: notes.getBoundingClientRect().top } }
    : {};
  history.replaceState({ ...history.state, ...place, dinnerOrder: order }, '');
  if (notes) sendDinner(notes.pathname, order);
}
