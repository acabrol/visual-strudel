import type { RhythmCycleModel } from '../core/model.ts';
import {
  loadPreset,
  resetAll,
  resetTrack,
  rotateClockwise,
  rotateCounterclockwise,
  setTempo,
  setTrackSound,
  setTrackSubdivisions,
  togglePreset,
  toggleStep,
} from '../core/operations.ts';
import type { RhythmCycleMessage } from './messages.ts';

export function update(model: RhythmCycleModel, message: RhythmCycleMessage): RhythmCycleModel {
  switch (message.id) {
    case 'TempoChanged':
      return setTempo(model, message.tempoMpm);
    case 'TrackSoundChanged':
      return setTrackSound(model, message.trackIndex, message.sound);
    case 'TrackSubdivisionsChanged':
      return setTrackSubdivisions(model, message.trackIndex, message.subdivisions);
    case 'StepToggled':
      return toggleStep(model, message.trackIndex, message.stepIndex);
    case 'PresetToggled':
      return togglePreset(model, message.trackIndex, message.presetId);
    case 'PresetLoaded':
      return loadPreset(model, message.trackIndex, message.presetId);
    case 'TrackReset':
      return resetTrack(model, message.trackIndex);
    case 'AllReset':
      return resetAll(model);
    case 'TrackRotatedClockwise':
      return rotateClockwise(model, message.trackIndex);
    case 'TrackRotatedCounterclockwise':
      return rotateCounterclockwise(model, message.trackIndex);
    default: {
      const exhaustive: never = message;
      return exhaustive;
    }
  }
}
