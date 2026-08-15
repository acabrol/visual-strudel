import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createRhythmCycleModel,
  DEFAULT_TRACKS,
  MAX_SUBDIVISIONS,
  MAX_TEMPO_MPM,
  MIN_SUBDIVISIONS,
  MIN_TEMPO_MPM,
} from '../src/index.ts';

describe('rhythm-cycle model', () => {
  it('initializes with rhythm-circle defaults', () => {
    const model = createRhythmCycleModel();

    assert.equal(model.tempoMpm, 30);
    assert.deepEqual(
      model.tracks.map((track) => track.subdivisions),
      [8, 8, 16],
    );
    assert.deepEqual(
      model.tracks.map((track) => track.midiKey),
      [38, 36, 44],
    );
    assert.deepEqual(
      model.tracks.map((track) => track.sound),
      ['sd', 'bd', 'hh'],
    );
    assert.deepEqual(
      model.tracks.map((track) => track.steps.some(Boolean)),
      [false, false, false],
    );
  });

  it('keeps default tracks immutable from created models', () => {
    const model = createRhythmCycleModel();
    const mutableSteps = model.tracks[0].steps as boolean[];
    mutableSteps[0] = true;

    assert.equal(DEFAULT_TRACKS[0].steps[0], false);
    assert.equal(createRhythmCycleModel().tracks[0].steps[0], false);
  });

  it('clamps tempo and subdivision values', () => {
    assert.equal(createRhythmCycleModel({ tempoMpm: -10 }).tempoMpm, MIN_TEMPO_MPM);
    assert.equal(createRhythmCycleModel({ tempoMpm: 1000 }).tempoMpm, MAX_TEMPO_MPM);
    assert.equal(createRhythmCycleModel({ tracks: [{ subdivisions: -1 }] }).tracks[0].subdivisions, MIN_SUBDIVISIONS);
    assert.equal(createRhythmCycleModel({ tracks: [{ subdivisions: 1000 }] }).tracks[0].subdivisions, MAX_SUBDIVISIONS);
  });
});
