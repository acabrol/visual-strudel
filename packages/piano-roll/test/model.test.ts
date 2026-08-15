import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEMO_NOTES, createPianoRollModel, getPitchRange, midiToNoteName, noteNameToMidi } from '../src/index.ts';

describe('piano-roll model and range helpers', () => {
  it('creates a default model', () => {
    const model = createPianoRollModel();

    assert.equal(model.length, 16);
    assert.equal(model.rangeBottom, 'F#2');
    assert.equal(model.rangeTop, 'D#3');
    assert.equal(model.sound, 'sawtooth');
    assert.equal(model.notes.length, 0);
  });

  it('normalizes demo notes and next id', () => {
    const model = createPianoRollModel({ notes: DEMO_NOTES });

    assert.equal(model.notes.length, 29);
    assert.equal(model.nextId, 29);
  });

  it('converts note names and ranges', () => {
    assert.equal(noteNameToMidi('C4'), 60);
    assert.equal(noteNameToMidi('F#2'), noteNameToMidi('Gb2'));
    assert.equal(midiToNoteName(60), 'C4');
    assert.deepEqual(
      getPitchRange('F#2', 'A2').map((row) => row.note),
      ['A2', 'G#2', 'G2', 'F#2'],
    );
  });

  it('rejects invalid ranges', () => {
    assert.throws(() => getPitchRange('D#3', 'F#2'), /Invalid piano-roll range/);
    assert.throws(() => noteNameToMidi('H2'), /Invalid note name/);
  });
});
