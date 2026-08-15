import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createRhythmCycleModel,
  decodeRhythmCycleState,
  encodeRhythmCycleState,
  loadPreset,
  setTempo,
  setTrackSound,
} from '../src/index.ts';

describe('rhythm-cycle state codec', () => {
  it('round-trips model state', () => {
    const model = setTrackSound(setTempo(loadPreset(createRhythmCycleModel(), 0, 'tresillo'), 42), 0, 'rim');
    const encoded = encodeRhythmCycleState(model);
    const decoded = decodeRhythmCycleState(encoded);

    assert.equal(decoded.ok, true);
    if (decoded.ok) {
      assert.equal(decoded.model.tempoMpm, 42);
      assert.equal(decoded.model.tracks[0].sound, 'rim');
      assert.deepEqual(decoded.model.tracks[0].steps, model.tracks[0].steps);
    }
  });

  it('rejects invalid encoded data', () => {
    assert.deepEqual(decodeRhythmCycleState('tempo=30'), { ok: false, error: 'Missing rhythms or subdivisions data.' });
    assert.deepEqual(decodeRhythmCycleState('rhythms=10x&subdivisions=3'), {
      ok: false,
      error: 'Invalid rhythm data.',
    });
  });
});
