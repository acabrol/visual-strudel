import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addNote, createPianoRollModel, decodePianoRollState, encodePianoRollState } from '../src/index.ts';

describe('piano-roll state codec', () => {
  it('round-trips state', () => {
    const model = addNote(createPianoRollModel({ sound: 'piano' }), { note: 'C3', start: 0 });
    const decoded = decodePianoRollState(encodePianoRollState(model));

    assert.equal(decoded.ok, true);
    if (decoded.ok) {
      assert.equal(decoded.model.notes.length, 1);
      assert.equal(decoded.model.sound, 'piano');
    }
  });

  it('returns typed decode errors', () => {
    const decoded = decodePianoRollState('{');

    assert.equal(decoded.ok, false);
  });
});
