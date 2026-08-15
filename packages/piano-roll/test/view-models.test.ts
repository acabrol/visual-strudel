import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createPianoRollModel, derivePianoRollViewModel } from '../src/index.ts';

describe('piano-roll view model', () => {
  it('derives rows, columns, and note rectangles', () => {
    const model = createPianoRollModel({
      length: 2,
      rangeBottom: 'C3',
      rangeTop: 'D3',
      notes: [{ id: 3, start: 0.5, length: 1, note: 'C3', selected: true }],
    });
    const view = derivePianoRollViewModel(model, { stepWidth: 10, rowHeight: 8, labelWidth: 20 });

    assert.deepEqual(
      view.rows.map((row) => row.note),
      ['D3', 'C#3', 'C3'],
    );
    assert.equal(view.columns.length, 4);
    assert.equal(view.notes[0].x, 30);
    assert.equal(view.notes[0].y, 16);
    assert.equal(view.notes[0].width, 20);
    assert.equal(view.notes[0].height, 8);
    assert.equal(view.notes[0].selected, true);
  });
});
