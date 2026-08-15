import { getHandRotation, getNodePosition, isStepPlaying, type Point } from '../core/geometry.ts';
import { hasActiveSteps } from '../core/operations.ts';
import { PRESETS, isPresetActive, type RhythmPreset } from '../core/presets.ts';
import type { RhythmCycleModel, RhythmTrack } from '../core/model.ts';

export type RhythmCycleDashboard = {
  readonly tempoMpm: number;
  readonly tracks: readonly RhythmTrackViewModel[];
  readonly hasActiveTracks: boolean;
};

export type RhythmTrackViewModel = RhythmTrack & {
  readonly trackIndex: number;
  readonly activeStepCount: number;
  readonly activePresets: readonly RhythmPreset[];
};

export type CircleNodeViewModel = Point & {
  readonly stepIndex: number;
  readonly label: string;
  readonly isActive: boolean;
  readonly isPlaying: boolean;
  readonly trackColor: string;
};

export type CircleViewModel = {
  readonly track: RhythmTrackViewModel;
  readonly radius: number;
  readonly innerRadius: number;
  readonly nodes: readonly CircleNodeViewModel[];
};

export type ClockViewModel = {
  readonly viewBox: string;
  readonly handRotation: number;
  readonly circles: readonly CircleViewModel[];
};

export type CircleViewModelOptions = {
  readonly cx?: number;
  readonly cy?: number;
  readonly radius?: number;
  readonly innerRadius?: number;
  readonly theta?: number;
};

export function deriveRhythmCycleDashboard(model: RhythmCycleModel): RhythmCycleDashboard {
  const tracks = model.tracks.map((track, trackIndex) => ({
    ...track,
    trackIndex,
    activeStepCount: track.steps.filter(Boolean).length,
    activePresets: PRESETS.filter((preset) => isPresetActive(track, preset)),
  }));
  return {
    tempoMpm: model.tempoMpm,
    tracks,
    hasActiveTracks: tracks.some(hasActiveSteps),
  };
}

export function createCircleViewModel(
  model: RhythmCycleModel,
  trackIndex: number,
  options: CircleViewModelOptions = {},
): CircleViewModel {
  const dashboard = deriveRhythmCycleDashboard(model);
  const track = dashboard.tracks[trackIndex];
  if (!track) {
    throw new RangeError(`Unknown rhythm-cycle track index ${trackIndex}`);
  }

  const cx = options.cx ?? 0;
  const cy = options.cy ?? 0;
  const radius = options.radius ?? 50 + 30 * trackIndex;
  const innerRadius = options.innerRadius ?? 8;
  const theta = options.theta ?? Number.NaN;

  return {
    track,
    radius,
    innerRadius,
    nodes: track.steps.map((isActive, stepIndex) => ({
      ...getNodePosition({ cx, cy, radius, stepIndex, subdivisions: track.subdivisions }),
      stepIndex,
      label: String(stepIndex + 1),
      isActive,
      isPlaying: Number.isFinite(theta) ? isStepPlaying(theta, track.subdivisions, stepIndex) : false,
      trackColor: track.color,
    })),
  };
}

export function createClockViewModel(model: RhythmCycleModel, theta = Number.NaN): ClockViewModel {
  return {
    viewBox: '-140 -140 280 280',
    handRotation: Number.isFinite(theta) ? getHandRotation(theta) : 0,
    circles: model.tracks.map((_, trackIndex) => createCircleViewModel(model, trackIndex, { theta })),
  };
}
