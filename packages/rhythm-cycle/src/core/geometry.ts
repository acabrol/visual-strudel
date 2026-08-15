export type Point = {
  readonly x: number;
  readonly y: number;
};

export type NodePositionInput = {
  readonly cx: number;
  readonly cy: number;
  readonly radius: number;
  readonly stepIndex: number;
  readonly subdivisions: number;
};

export function getNodePosition({ cx, cy, radius, stepIndex, subdivisions }: NodePositionInput): Point {
  const theta = -2 * Math.PI * (stepIndex / subdivisions - 1 / 4);
  return {
    x: cx + radius * Math.cos(theta),
    y: cy - radius * Math.sin(theta),
  };
}

export function positionToTransform(point: Point): string {
  return `translate(${point.x},${point.y})`;
}

export function getPlayingStep(theta: number, subdivisions: number): number {
  if (!Number.isFinite(theta) || subdivisions <= 0) {
    return 0;
  }
  const phase = normalizePhase(theta / (2 * Math.PI));
  return Math.min(subdivisions - 1, Math.floor(phase * subdivisions));
}

export function isStepPlaying(theta: number, subdivisions: number, stepIndex: number, threshold = 0.02): boolean {
  if (getPlayingStep(theta, subdivisions) !== stepIndex) {
    return false;
  }
  const phase = normalizePhase(theta / (2 * Math.PI));
  const musicTime = phase * subdivisions;
  return (musicTime % 1) / subdivisions <= threshold;
}

export function getHandRotation(theta: number): number {
  return (360 * (theta + Math.PI)) / (2 * Math.PI);
}

function normalizePhase(value: number): number {
  return ((value % 1) + 1) % 1;
}
