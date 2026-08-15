const NOTE_TO_SEMITONE: Record<string, number> = {
  C: 0,
  'C#': 1,
  DB: 1,
  D: 2,
  'D#': 3,
  EB: 3,
  E: 4,
  F: 5,
  'F#': 6,
  GB: 6,
  G: 7,
  'G#': 8,
  AB: 8,
  A: 9,
  'A#': 10,
  BB: 10,
  B: 11,
};

const SEMITONE_TO_NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export type PitchRow = {
  readonly note: string;
  readonly midi: number;
  readonly rowIndex: number;
  readonly isAccidental: boolean;
};

export function noteNameToMidi(noteName: string): number {
  const match = String(noteName)
    .trim()
    .match(/^([a-gA-G])([#bB]?)(-?\d+)$/);
  if (!match) {
    throw new RangeError(`Invalid note name: ${noteName}`);
  }
  const pitch = `${match[1].toUpperCase()}${match[2].toUpperCase()}`;
  const semitone = NOTE_TO_SEMITONE[pitch];
  if (semitone === undefined) {
    throw new RangeError(`Invalid note pitch: ${noteName}`);
  }
  const octave = Number.parseInt(match[3], 10);
  return (octave + 1) * 12 + semitone;
}

export function midiToNoteName(midi: number): string {
  if (!Number.isInteger(midi)) {
    throw new RangeError(`Invalid MIDI note: ${midi}`);
  }
  const semitone = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${SEMITONE_TO_NOTE[semitone]}${octave}`;
}

export function getPitchRange(rangeBottom: string, rangeTop: string): readonly PitchRow[] {
  const bottom = noteNameToMidi(rangeBottom);
  const top = noteNameToMidi(rangeTop);
  if (bottom > top) {
    throw new RangeError(`Invalid piano-roll range: ${rangeBottom} is above ${rangeTop}`);
  }
  const rows: PitchRow[] = [];
  for (let midi = top; midi >= bottom; midi--) {
    const note = midiToNoteName(midi);
    rows.push({
      note,
      midi,
      rowIndex: rows.length,
      isAccidental: note.includes('#'),
    });
  }
  return rows;
}

export function clampNoteToRange(noteName: string, rangeBottom: string, rangeTop: string): string {
  const midi = noteNameToMidi(noteName);
  const bottom = noteNameToMidi(rangeBottom);
  const top = noteNameToMidi(rangeTop);
  return midiToNoteName(Math.min(top, Math.max(bottom, midi)));
}
