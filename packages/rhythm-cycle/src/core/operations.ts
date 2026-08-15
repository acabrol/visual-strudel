import { clampSubdivisions, clampTempo, normalizeSteps, type RhythmCycleModel, type RhythmTrack } from './model.ts';
import { getPresetById, isPresetActive } from './presets.ts';

export function setTempo(model: RhythmCycleModel, tempoMpm: number): RhythmCycleModel {
  return { ...model, tempoMpm: clampTempo(tempoMpm) };
}

export function setTrackSound(model: RhythmCycleModel, trackIndex: number, sound: string): RhythmCycleModel {
  return updateTrack(model, trackIndex, (track) => ({ ...track, sound: sound.trim() || track.sound }));
}

export function setTrackSubdivisions(
  model: RhythmCycleModel,
  trackIndex: number,
  subdivisions: number,
): RhythmCycleModel {
  const nextSubdivisions = clampSubdivisions(subdivisions);
  return updateTrack(model, trackIndex, (track) => ({
    ...track,
    subdivisions: nextSubdivisions,
    steps: normalizeSteps(track.steps, nextSubdivisions),
  }));
}

export function toggleStep(model: RhythmCycleModel, trackIndex: number, stepIndex: number): RhythmCycleModel {
  return updateTrack(model, trackIndex, (track) => {
    if (!isValidStepIndex(track, stepIndex)) {
      return track;
    }
    const steps = [...track.steps];
    steps[stepIndex] = !steps[stepIndex];
    return { ...track, steps };
  });
}

export function loadPreset(model: RhythmCycleModel, trackIndex: number, presetId: string): RhythmCycleModel {
  const preset = getPresetById(presetId);
  if (!preset) {
    return model;
  }
  return updateTrack(model, trackIndex, (track) => ({
    ...track,
    subdivisions: preset.pattern.length,
    steps: [...preset.pattern],
  }));
}

export function togglePreset(model: RhythmCycleModel, trackIndex: number, presetId: string): RhythmCycleModel {
  const preset = getPresetById(presetId);
  if (!preset) {
    return model;
  }
  const track = model.tracks[trackIndex];
  if (!track) {
    return model;
  }
  return isPresetActive(track, preset) ? resetTrack(model, trackIndex) : loadPreset(model, trackIndex, presetId);
}

export function resetTrack(model: RhythmCycleModel, trackIndex: number): RhythmCycleModel {
  return updateTrack(model, trackIndex, (track) => ({ ...track, steps: Array(track.subdivisions).fill(false) }));
}

export function resetAll(model: RhythmCycleModel): RhythmCycleModel {
  return {
    ...model,
    tracks: model.tracks.map((track) => ({ ...track, steps: Array(track.subdivisions).fill(false) })),
  };
}

export function rotateClockwise(model: RhythmCycleModel, trackIndex: number): RhythmCycleModel {
  return updateTrack(model, trackIndex, (track) => {
    if (track.steps.length === 0) {
      return track;
    }
    return { ...track, steps: [track.steps[track.steps.length - 1], ...track.steps.slice(0, -1)] };
  });
}

export function rotateCounterclockwise(model: RhythmCycleModel, trackIndex: number): RhythmCycleModel {
  return updateTrack(model, trackIndex, (track) => {
    if (track.steps.length === 0) {
      return track;
    }
    return { ...track, steps: [...track.steps.slice(1), track.steps[0]] };
  });
}

export function hasActiveSteps(track: RhythmTrack): boolean {
  return track.steps.some(Boolean);
}

function updateTrack(
  model: RhythmCycleModel,
  trackIndex: number,
  update: (track: RhythmTrack) => RhythmTrack,
): RhythmCycleModel {
  if (!Number.isInteger(trackIndex) || trackIndex < 0 || trackIndex >= model.tracks.length) {
    return model;
  }
  return {
    ...model,
    tracks: model.tracks.map((track, index) => (index === trackIndex ? update(track) : track)),
  };
}

function isValidStepIndex(track: RhythmTrack, stepIndex: number): boolean {
  return Number.isInteger(stepIndex) && stepIndex >= 0 && stepIndex < track.steps.length;
}
