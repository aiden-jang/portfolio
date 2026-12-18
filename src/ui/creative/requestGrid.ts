import { requestBatch } from '../../data/requestBatch';

const columns = 20;
const cellWidth = 960 / columns;
const cellHeight = 240 / (requestBatch.count / columns);
export const requestGrid = Array.from({ length: requestBatch.count }, (_, i) => ({
  x: (i % columns) * cellWidth,
  y: Math.floor(i / columns) * cellHeight,
  width: cellWidth - 6,
  height: cellHeight - 10,
}));
