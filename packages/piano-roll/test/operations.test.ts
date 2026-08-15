import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addNote,
  addChord,
  clearSelection,
  createPianoRollModel,
  deleteSelectedNotes,
  loadDemoNotes,
  selectNote,
  setLength,
  setRange,
  setSound,
  setZoom,
  update,
  updateNote,
} from '../src/index.ts';

describe('piano-roll operations', () => {
  it('adds a selected note and increments ids', () => {
    const model = addNote(createPianoRollModel(), { note: 'C3', start: 1.2 });

    assert.equal(model.notes.length, 1);
    assert.equal(model.notes[0].id, 0);
    assert.equal(model.notes[0].start, 1);
    assert.equal(model.notes[0].selected, true);
    assert.equal(model.nextId, 1);
  });

  it('updates, selects, clears, and deletes notes immutably', () => {
    let model = addNote(createPianoRollModel(), { note: 'C3', start: 0 });
    model = addNote(model, { note: 'D3', start: 1 });
    model = updateNote(model, 0, { length: 2 });
    model = selectNote(model, 0);

    assert.equal(model.notes[0].length, 2);
    assert.equal(model.notes[0].selected, true);
    assert.equal(model.notes[1].selected, false);

    model = clearSelection(model);
    assert.equal(
      model.notes.some((note) => note.selected),
      false,
    );

    model = selectNote(model, 1);
    model = deleteSelectedNotes(model);
    assert.deepEqual(
      model.notes.map((note) => note.id),
      [0],
    );
  });

  it('loads demo data and changes settings', () => {
    let model = loadDemoNotes(createPianoRollModel());
    model = setLength(model, 8);
    model = setRange(model, 'G2', 'C3');
    model = setZoom(model, 2, 0.25);
    model = setSound(model, 'sawtooth');

    assert.equal(model.length, 8);
    assert.equal(model.rangeBottom, 'G2');
    assert.equal(model.rangeTop, 'C3');
    assert.equal(model.zoomX, 2);
    assert.equal(model.zoomY, 0.5);
    assert.equal(model.sound, 'sawtooth');
  });

  it('updates through app messages', () => {
    const model = update(createPianoRollModel(), { id: 'NoteAdded', note: 'A2', start: 2 });

    assert.equal(model.notes[0].note, 'A2');
  });

  it('adds chord tones at the selected root start', () => {
    const model = addChord(createPianoRollModel({ rangeTop: 'G3' }), {
      note: 'C3',
      start: 2,
      length: 1,
      quality: 'minor',
    });

    assert.deepEqual(
      model.notes.map((note) => note.note),
      ['C3', 'D#3', 'G3'],
    );
    assert.equal(
      model.notes.every((note) => note.start === 2),
      true,
    );
    assert.equal(
      model.notes.every((note) => note.selected),
      true,
    );
  });
});
