type Frame = { phone: boolean; x: number; y: number; w: number; h: number };
export function studio(canvas: HTMLCanvasElement): Promise<{
  resize(width: number, height: number): void;
  draw(shot: number, progress: number, frames: Frame[], orbit: number): void;
  dispose(): void;
}>;
