import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createRhythmCycleModel,
  generateStrudelCode,
  loadPreset,
  setTempo,
  stepsToMiniNotation,
  stepsToStructNotation,
  trackToStructCode,
  trackToStrudelCode,
} from '../src/index.ts';

describe('rhythm-cycle Strudel code generation', () => {
  it('generates a silent template for an empty default model', () => {
    assert.equal(generateStrudelCode(createRhythmCycleModel()).code, ['setcps(30 / 60)', '', 's("~")'].join('\n'));
  });

  it('generates exact mini-notation for a track', () => {
    const model = loadPreset(createRhythmCycleModel(), 0, 'tresillo');
    assert.equal(stepsToMiniNotation(model.tracks[0]), 'sd ~ ~ sd ~ ~ sd ~');
    assert.equal(trackToStrudelCode(model.tracks[0]), 's("sd ~ ~ sd ~ ~ sd ~")');
  });

  it('generates a stack for active tracks with mixed subdivisions', () => {
    let model = loadPreset(createRhythmCycleModel(), 0, 'tresillo');
    model = loadPreset(model, 1, 'basic-2');
    model = loadPreset(model, 2, 'basic-4');
    const generated = generateStrudelCode(setTempo(model, 45));

    assert.equal(
      generated.code,
      [
        'setcps(45 / 60)',
        '',
        'stack(',
        '  s("sd ~ ~ sd ~ ~ sd ~"),',
        '  s("bd ~ ~ ~ bd ~ ~ ~"),',
        '  s("hh ~ ~ ~ hh ~ ~ ~ hh ~ ~ ~ hh ~ ~ ~")',
        ')',
      ].join('\n'),
    );
  });

  it('generates selected-track output', () => {
    const model = loadPreset(createRhythmCycleModel(), 2, 'basic-4');
    assert.equal(
      generateStrudelCode(model, 'selected-track', { selectedTrackIndex: 2 }).code,
      ['setcps(30 / 60)', '', 's("hh ~ ~ ~ hh ~ ~ ~ hh ~ ~ ~ hh ~ ~ ~")'].join('\n'),
    );
  });

  it('generates struct output', () => {
    const model = loadPreset(createRhythmCycleModel(), 0, 'tresillo');
    assert.equal(stepsToStructNotation(model.tracks[0]), 'x ~ ~ x ~ ~ x ~');
    assert.equal(trackToStructCode(model.tracks[0]), 's("sd").struct("x ~ ~ x ~ ~ x ~")');
    assert.match(generateStrudelCode(model, 'struct').code, /struct/);
  });
});
