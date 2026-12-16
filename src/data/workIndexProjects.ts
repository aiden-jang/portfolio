type WorkIndexProject = {
  id: string;
  title: string;
  description: string;
  image: string;
  action?: string;
};

export const WORK_INDEX_PROJECTS: WorkIndexProject[] = [
  {
    id: 'everythingisfine',
    title: 'meanwhile.',
    description: 'Explore a recorded earthquake off Kamchatka and compare agency readings.',
    image: 'meanwhile-work-cover.webp',
    action: 'Explore globe',
  },
  {
    id: 'iodine',
    title: 'Iodine',
    description:
      'I contributed edit recovery to this open-source IDE. Undo an agent’s change in the preview.',
    image: 'iodine-work-cover.webp',
    action: 'Undo an edit',
  },
  {
    id: 'bloomnote',
    title: 'bloomnote',
    description: 'A note grown into a garden',
    image: 'bloomnote-gerbera-cover.webp',
    action: 'Plant a flower',
  },
  {
    id: 'iguess',
    title: 'iguess',
    description: 'A drawing game with a live guess',
    image: 'iguess.jpg',
    action: 'Start drawing',
  },
  {
    id: 'mrrp',
    title: 'mrrp',
    description: 'A little room for Bean',
    image: 'scenes/mrrp-room-art-desktop.webp',
    action: 'Visit Bean',
  },
  {
    id: 'wherever',
    title: 'wherever',
    description: 'Dinner for two',
    image: 'scenes/wherever-pizza.jpg',
    action: 'Choose dinner',
  },
  {
    id: 'owewell',
    title: 'owewell',
    description: 'A shared dinner bill',
    image: 'owewell-share-cover.webp',
    action: 'Split the bill',
  },
  {
    id: 'worth',
    title: 'worth',
    description: 'Meals worth keeping',
    image: 'worth-favorite-cover.webp',
    action: 'Save a favorite',
  },
  {
    id: 'platform',
    title: 'Shared sign-in',
    description: 'One account for the apps',
    image: 'platform-launcher-cover.webp',
  },
];
