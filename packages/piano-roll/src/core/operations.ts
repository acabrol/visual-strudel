import { DEMO_NOTES } from './demo-data.ts';
import {
  DEFAULT_NOTE_COLOR,
  DEFAULT_VELOCITY,
  clampLength,
  clampStep,
  clampZoom,
  createPianoRollModel,
  normalizeNote,
  sanitizeSound,
  type PianoRollModel,
  type PianoRollNote,
} from './model.ts';
import { clampNoteToRange, midiToNoteName, noteNameToMidi } from './range.ts';

export type SelectMode = 'single' | 'toggle' | 'add';

export type AddNoteInput = Partial<Omit<PianoRollNote, 'id'>> & Pick<PianoRollNote, 'note' | 'start'>;

export type ChordQuality = 'major' | 'minor' | 'diminished' | 'augmented' | 'sus2' | 'sus4' | 'power';

export const CHORD_INTERVALS: Record<ChordQuality, readonly number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  power: [0, 7],
};

export function addNote(model: PianoRollModel, input: AddNoteInput): PianoRollModel {
  const note = normalizeNote(
    {
      length: 1,
      velocity: DEFAULT_VELOCITY,
      color: DEFAULT_NOTE_COLOR,
      selected: true,
      ...input,
      note: clampNoteToRange(input.note, model.rangeBottom, model.rangeTop),
      id: model.nextId,
    },
    model.nextId,
    model.length,
  );
  return {
    ...model,
    notes: [...model.notes.map((item) => ({ ...item, selected: false })), note],
    nextId: model.nextId + 1,
  };
}

export function addChord(
  model: PianoRollModel,
  input: AddNoteInput & { readonly quality?: ChordQuality },
): PianoRollModel {
  const intervals = CHORD_INTERVALS[input.quality ?? 'major'] ?? CHORD_INTERVALS.major;
  const rootMidi = noteNameToMidi(input.note);
  const chordNotes = intervals.map((interval) =>
    clampNoteToRange(midiToNoteName(rootMidi + interval), model.rangeBottom, model.rangeTop),
  );
  const uniqueNotes = [...new Set(chordNotes)];
  const start = clampStep(input.start, 0, model.length - 0.5);
  const existing = new Set(model.notes.filter((note) => note.start === start).map((note) => note.note));
  const newNotes = uniqueNotes
    .filter((note) => !existing.has(note))
    .map((note, index) =>
      normalizeNote(
        {
          length: input.length ?? 1,
          velocity: input.velocity ?? DEFAULT_VELOCITY,
          color: input.color ?? DEFAULT_NOTE_COLOR,
          ...input,
          note,
          start,
          id: model.nextId + index,
          selected: true,
        },
        model.nextId + index,
        model.length,
      ),
    );
  return {
    ...model,
    notes: [
      ...model.notes.map((note) => ({
        ...note,
        selected: note.start === start && uniqueNotes.includes(note.note),
      })),
      ...newNotes,
    ],
    nextId: model.nextId + newNotes.length,
  };
}

export function updateNote(
  model: PianoRollModel,
  id: number,
  patch: Partial<Omit<PianoRollNote, 'id'>>,
): PianoRollModel {
  return {
    ...model,
    notes: model.notes.map((note) => {
      if (note.id !== id) {
        return note;
      }
      const start = patch.start === undefined ? note.start : clampStep(patch.start, 0, model.length - 0.5);
      return normalizeNote(
        {
          ...note,
          ...patch,
          start,
          note: patch.note ? clampNoteToRange(patch.note, model.rangeBottom, model.rangeTop) : note.note,
        },
        id,
        model.length,
      );
    }),
  };
}

export function selectNote(model: PianoRollModel, id: number, mode: SelectMode = 'single'): PianoRollModel {
  return {
    ...model,
    notes: model.notes.map((note) => {
      if (mode === 'single') {
        return { ...note, selected: note.id === id };
      }
      if (note.id !== id) {
        return note;
      }
      return { ...note, selected: mode === 'add' ? true : !note.selected };
    }),
  };
}

export function clearSelection(model: PianoRollModel): PianoRollModel {
  return { ...model, notes: model.notes.map((note) => ({ ...note, selected: false })) };
}

export function deleteSelectedNotes(model: PianoRollModel): PianoRollModel {
  return { ...model, notes: model.notes.filter((note) => !note.selected) };
}

export function deleteNote(model: PianoRollModel, id: number): PianoRollModel {
  return { ...model, notes: model.notes.filter((note) => note.id !== id) };
}

export function clearNotes(model: PianoRollModel): PianoRollModel {
  return { ...model, notes: [] };
}

export function loadDemoNotes(model: PianoRollModel): PianoRollModel {
  return createPianoRollModel({
    ...model,
    notes: DEMO_NOTES,
    nextId: DEMO_NOTES.length,
  });
}

export function setLength(model: PianoRollModel, length: number): PianoRollModel {
  return createPianoRollModel({ ...model, length: clampLength(length), notes: model.notes });
}

export function setRange(model: PianoRollModel, rangeBottom: string, rangeTop: string): PianoRollModel {
  return createPianoRollModel({
    ...model,
    rangeBottom,
    rangeTop,
    notes: model.notes.map((note) => ({ ...note, note: clampNoteToRange(note.note, rangeBottom, rangeTop) })),
  });
}

export function setZoom(model: PianoRollModel, zoomX: number, zoomY: number): PianoRollModel {
  return { ...model, zoomX: clampZoom(zoomX), zoomY: clampZoom(zoomY) };
}

export function setSound(model: PianoRollModel, sound: string): PianoRollModel {
  return { ...model, sound: sanitizeSound(sound) };
}
