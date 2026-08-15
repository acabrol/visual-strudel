import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createRhythmCycleModel,
  isPresetActive,
  loadPreset,
  PRESETS,
  resetAll,
  resetTrack,
  rotateClockwise,
  rotateCounterclockwise,
  setTempo,
  setTrackSound,
  setTrackSubdivisions,
  togglePreset,
  toggleStep,
  update,
} from '../src/index.ts';

describe('rhythm-cycle operations', () => {
  it('toggles steps immutably', () => {
    const initial = createRhythmCycleModel();
    const next = toggleStep(initial, 0, 3);

    assert.equal(initial.tracks[0].steps[3], false);
    assert.equal(next.tracks[0].steps[3], true);
  });

  it('loads and toggles presets', () => {
    const model = createRhythmCycleModel();
    const tresillo = PRESETS[0];
    const loaded = loadPreset(model, 0, tresillo.id);

    assert.equal(loaded.tracks[0].subdivisions, 8);
    assert.equal(isPresetActive(loaded.tracks[0], tresillo), true);

    const reset = togglePreset(loaded, 0, tresillo.id);
    assert.equal(reset.tracks[0].steps.some(Boolean), false);
  });

  it('changes subdivisions while preserving existing step indexes', () => {
    const model = toggleStep(toggleStep(createRhythmCycleModel(), 0, 0), 0, 7);
    const expanded = setTrackSubdivisions(model, 0, 10);
    const reduced = setTrackSubdivisions(expanded, 0, 4);

    assert.deepEqual(expanded.tracks[0].steps, [true, false, false, false, false, false, false, true, false, false]);
    assert.deepEqual(reduced.tracks[0].steps, [true, false, false, false]);
  });

  it('rotates patterns in both directions', () => {
    const model = createRhythmCycleModel({ tracks: [{ steps: [true, false, true, false], subdivisions: 4 }] });

    assert.deepEqual(rotateClockwise(model, 0).tracks[0].steps, [false, true, false, true]);
    assert.deepEqual(rotateCounterclockwise(model, 0).tracks[0].steps, [false, true, false, true]);
  });

  it('resets one track or all tracks', () => {
    const model = toggleStep(toggleStep(createRhythmCycleModel(), 0, 0), 1, 0);

    assert.deepEqual(
      resetTrack(model, 0).tracks.map((track) => track.steps.some(Boolean)),
      [false, true, false],
    );
    assert.deepEqual(
      resetAll(model).tracks.map((track) => track.steps.some(Boolean)),
      [false, false, false],
    );
  });

  it('updates through reducer messages', () => {
    let model = createRhythmCycleModel();
    model = update(model, { id: 'TempoChanged', tempoMpm: 60 });
    model = update(model, { id: 'TrackSoundChanged', trackIndex: 0, sound: 'cp' });
    model = update(model, { id: 'StepToggled', trackIndex: 0, stepIndex: 2 });
    model = update(model, { id: 'TrackRotatedClockwise', trackIndex: 0 });

    assert.equal(model.tempoMpm, 60);
    assert.equal(model.tracks[0].sound, 'cp');
    assert.equal(model.tracks[0].steps[3], true);
  });

  it('ignores invalid indexes', () => {
    const model = createRhythmCycleModel();
    assert.equal(toggleStep(model, 10, 0), model);
    assert.equal(setTrackSound(model, -1, 'cp'), model);
    assert.equal(setTempo(model, 55).tempoMpm, 55);
  });
});
