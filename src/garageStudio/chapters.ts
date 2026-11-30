export type Chapter = 'walk' | 'detail' | 'light' | 'lineup';

export const chapters: Record<Chapter, string> = {
  walk: 'Walkaround',
  detail: 'Details',
  light: 'Blackout',
  lineup: 'Lineup',
};
export const detailCars = [15, 16, 10] as const;
export const detailYaw = (car: number) => (car === 10 ? 0.02 : car === 16 ? 2.81 : 2.61);
export const supportsDetail = (id: number) => detailCars.some((car) => car === id);
export const detailCarFor = (id: number) => (supportsDetail(id) ? id : detailCars[0]);
