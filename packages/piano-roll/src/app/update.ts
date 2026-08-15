import type { PianoRollModel } from '../core/model.ts';
import {
  addNote,
  addChord,
  clearNotes,
  clearSelection,
  deleteNote,
  deleteSelectedNotes,
  loadDemoNotes,
  selectNote,
  setLength,
  setRange,
  setSound,
  setZoom,
  updateNote,
} from '../core/operations.ts';
import type { PianoRollMessage } from './messages.ts';

export function update(model: PianoRollModel, message: PianoRollMessage): PianoRollModel {
  switch (message.id) {
    case 'NoteAdded':
      return addNote(model, { note: message.note, start: message.start, length: message.length });
    case 'ChordAdded':
      return addChord(model, {
        note: message.note,
        start: message.start,
        length: message.length,
        quality: message.quality,
      });
    case 'NoteUpdated':
      return updateNote(model, message.noteId, message.patch);
    case 'NoteSelected':
      return selectNote(model, message.noteId, message.mode);
    case 'SelectionCleared':
      return clearSelection(model);
    case 'SelectedNotesDeleted':
      return deleteSelectedNotes(model);
    case 'NoteDeleted':
      return deleteNote(model, message.noteId);
    case 'NotesCleared':
      return clearNotes(model);
    case 'DemoLoaded':
      return loadDemoNotes(model);
    case 'LengthChanged':
      return setLength(model, message.length);
    case 'RangeChanged':
      return setRange(model, message.rangeBottom, message.rangeTop);
    case 'ZoomChanged':
      return setZoom(model, message.zoomX, message.zoomY);
    case 'SoundChanged':
      return setSound(model, message.sound);
    default: {
      const exhaustive: never = message;
      return exhaustive;
    }
  }
}
