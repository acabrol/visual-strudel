import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addNote,
  createPianoRollModel,
  generateStackedNotesCode,
  generateStrudelCode,
  groupNotesByStart,
  selectNote,
} from '../src/index.ts';

describe('piano-roll Strudel code generation', () => {
  it('generates silence for an empty model', () => {
    assert.equal(generateStrudelCode(createPianoRollModel()).code, '$: note("~").s("sawtooth").clip(1)');
  });

  it('groups simultaneous notes as chord tokens', () => {
    let model = createPianoRollModel({ length: 2, rangeTop: 'E3', sound: 'piano' });
    model = addNote(model, { note: 'C3', start: 0 });
    model = addNote(model, { note: 'E3', start: 0 });
    model = addNote(model, { note: 'D3', start: 1 });

    assert.equal(groupNotesByStart(model.notes).get(0)?.length, 2);
    assert.equal(generateStrudelCode(model).code, '$: note("[C3,E3] ~ D3 ~").piano()');
  });

  it('generates selected-note and stacked-note targets', () => {
    let model = createPianoRollModel({
      sound: 'piano',
      length: 2,
      notes: [
        { id: 0, note: 'C3', start: 0 },
        { id: 1, note: 'D3', start: 1 },
      ],
    });
    model = selectNote(model, 1);

    assert.equal(generateStrudelCode(model, 'selected-notes').code, '$: note("~ ~ D3 ~").piano()');
    assert.equal(
      generateStackedNotesCode(model),
      ['$: stack(', '  note("C3").piano().late(0),', '  note("D3").piano().late(1)', ')'].join('\n'),
    );
  });

  it('adds clip for explicit synth sounds', () => {
    const model = createPianoRollModel({ sound: 'sawtooth', notes: [{ id: 0, note: 'C3', start: 0 }] });

    assert.equal(
      generateStrudelCode(model).code,
      '$: note("C3 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~").s("sawtooth").clip(1)',
    );
  });
});
