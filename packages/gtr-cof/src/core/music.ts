import { itemAt, rotate, shortestModularDistance } from "./modular.ts";

export const CHROMATIC_SIZE = 12;

export type NaturalName = "A" | "B" | "C" | "D" | "E" | "F" | "G";
export type AccidentalName = "" | "♯" | "x" | "♭" | "♭♭";
export type NoteName = `${NaturalName}${AccidentalName}`;

export type NaturalNote = {
  readonly id: number;
  readonly chromaticIndex: number;
  readonly name: NaturalName;
};

export type NoteSpec = {
  readonly natural: NaturalNote;
  readonly chromaticIndex: number;
  readonly index: number;
  readonly accidentalOffset: number;
  readonly offset: number;
  readonly name: NoteName;
  readonly label: NoteName;
};

export type IntervalQuality = "Nat" | "Maj" | "Min" | "Aug" | "Dim";

export type Interval = {
  readonly ord: number;
  readonly type: IntervalQuality;
  readonly colour: string;
};

export type Mode = {
  readonly name: string;
  readonly index: number;
};

export type ScaleFamily = {
  readonly index: number;
  readonly name: string;
  readonly intervals: readonly boolean[];
  readonly modes: readonly Mode[];
  readonly defaultModeIndex: number;
};

export type ChordType = "Major" | "Minor" | "Diminished" | "Augmented";

export type Chord = {
  readonly romanNumeral: string;
  readonly type: ChordType;
};

export type ScaleNote = {
  readonly note: NoteSpec;
  readonly interval: Interval;
  readonly intervalName: string;
  readonly isScaleNote: boolean;
  readonly isTonic: boolean;
  readonly noteNumber: number;
  readonly chord?: Chord;
};

export type MusicNode = {
  readonly scaleNote: ScaleNote;
  readonly chordInterval: Interval;
  readonly intervalName: string;
  readonly isChordRoot: boolean;
  readonly toggle: boolean;
  readonly midiToggle: boolean;
};

export const NATURALS: readonly NaturalNote[] = [
  { id: 0, chromaticIndex: 0, name: "A" },
  { id: 1, chromaticIndex: 2, name: "B" },
  { id: 2, chromaticIndex: 3, name: "C" },
  { id: 3, chromaticIndex: 5, name: "D" },
  { id: 4, chromaticIndex: 7, name: "E" },
  { id: 5, chromaticIndex: 8, name: "F" },
  { id: 6, chromaticIndex: 10, name: "G" }
];

const ACCIDENTALS = new Map<number, AccidentalName>([
  [0, ""],
  [1, "♯"],
  [2, "x"],
  [-1, "♭"],
  [-2, "♭♭"]
]);

const INTERVAL_NAMES: Record<IntervalQuality, string> = {
  Nat: "",
  Maj: "M",
  Min: "m",
  Aug: "A",
  Dim: "d"
};

const INTERVALS: readonly (readonly Interval[])[] = [
  [
    { ord: 0, type: "Nat", colour: "interval-color-0" },
    { ord: 1, type: "Dim", colour: "interval-color-0" }
  ],
  [
    { ord: 1, type: "Min", colour: "interval-color-1" },
    { ord: 0, type: "Aug", colour: "interval-color-1" }
  ],
  [
    { ord: 1, type: "Maj", colour: "interval-color-2" },
    { ord: 2, type: "Dim", colour: "interval-color-2" }
  ],
  [
    { ord: 2, type: "Min", colour: "interval-color-3" },
    { ord: 1, type: "Aug", colour: "interval-color-3" }
  ],
  [
    { ord: 2, type: "Maj", colour: "interval-color-4" },
    { ord: 3, type: "Dim", colour: "interval-color-4" }
  ],
  [
    { ord: 3, type: "Nat", colour: "interval-color-5" },
    { ord: 2, type: "Aug", colour: "interval-color-5" }
  ],
  [
    { ord: 4, type: "Dim", colour: "interval-color-6" },
    { ord: 3, type: "Aug", colour: "interval-color-6" }
  ],
  [
    { ord: 4, type: "Nat", colour: "interval-color-7" },
    { ord: 5, type: "Dim", colour: "interval-color-7" }
  ],
  [
    { ord: 5, type: "Min", colour: "interval-color-8" },
    { ord: 4, type: "Aug", colour: "interval-color-8" }
  ],
  [
    { ord: 5, type: "Maj", colour: "interval-color-9" },
    { ord: 6, type: "Dim", colour: "interval-color-9" }
  ],
  [
    { ord: 6, type: "Min", colour: "interval-color-10" },
    { ord: 5, type: "Aug", colour: "interval-color-10" }
  ],
  [
    { ord: 6, type: "Maj", colour: "interval-color-11" },
    { ord: 0, type: "Dim", colour: "interval-color-11" }
  ]
];

const DIATONIC_MODES: readonly Mode[] = [
  { name: "Lydian", index: 5 },
  { name: "Major / Ionian", index: 0 },
  { name: "Mixolydian", index: 7 },
  { name: "Dorian", index: 2 },
  { name: "N Minor / Aeolian", index: 9 },
  { name: "Phrygian", index: 4 },
  { name: "Locrian", index: 11 }
];

const HARMONIC_MINOR_MODES: readonly Mode[] = [
  { name: "Lydian ♯2", index: 5 },
  { name: "Ionian ♯5", index: 0 },
  { name: "Superlocrian", index: 8 },
  { name: "Dorian ♯4", index: 2 },
  { name: "Harmonic Minor", index: 9 },
  { name: "Phrygian Dominant", index: 4 },
  { name: "Locrian ♯6", index: 11 }
];

const JAZZ_MINOR_MODES: readonly Mode[] = [
  { name: "Lydian Dominant", index: 5 },
  { name: "Jazz Minor", index: 0 },
  { name: "Mixolydian ♭6", index: 7 },
  { name: "Assyrian", index: 2 },
  { name: "Locrian ♮2", index: 9 },
  { name: "Lydian Augmented", index: 3 },
  { name: "Altered scale", index: 11 }
];

export const SCALE_FAMILIES: readonly ScaleFamily[] = [
  {
    index: 0,
    name: "diatonic",
    intervals: [true, false, true, false, true, true, false, true, false, true, false, true],
    modes: DIATONIC_MODES,
    defaultModeIndex: 0
  },
  {
    index: 1,
    name: "harmonic minor",
    intervals: [true, false, true, false, true, true, false, false, true, true, false, true],
    modes: HARMONIC_MINOR_MODES,
    defaultModeIndex: 9
  },
  {
    index: 2,
    name: "jazz minor",
    intervals: [true, false, true, true, false, true, false, true, false, true, false, true],
    modes: JAZZ_MINOR_MODES,
    defaultModeIndex: 0
  },
  {
    index: 3,
    name: "whole tone",
    intervals: [true, false, true, false, true, false, true, false, true, false, true, false],
    modes: [{ name: "Whole Tone", index: 0 }],
    defaultModeIndex: 0
  },
  {
    index: 4,
    name: "diminished",
    intervals: [true, false, true, true, false, true, true, false, true, true, false, true],
    modes: [{ name: "Diminished", index: 0 }],
    defaultModeIndex: 0
  }
];

export const NOTES: readonly { readonly name: NoteName; readonly index: number }[] = [
  { name: "A", index: 0 },
  { name: "A♯", index: 1 },
  { name: "A♭", index: 11 },
  { name: "B", index: 2 },
  { name: "B♯", index: 3 },
  { name: "B♭", index: 1 },
  { name: "C", index: 3 },
  { name: "C♯", index: 4 },
  { name: "C♭", index: 2 },
  { name: "D", index: 5 },
  { name: "D♯", index: 6 },
  { name: "D♭", index: 4 },
  { name: "E", index: 7 },
  { name: "E♯", index: 8 },
  { name: "E♭", index: 6 },
  { name: "F", index: 8 },
  { name: "F♯", index: 9 },
  { name: "F♭", index: 7 },
  { name: "G", index: 10 },
  { name: "G♯", index: 11 },
  { name: "G♭", index: 9 }
];

export function createNoteSpec(naturalChromaticIndex: number, chromaticIndex: number): NoteSpec {
  const natural = NATURALS.find((candidate) => candidate.chromaticIndex === naturalChromaticIndex);
  if (!natural) {
    throw new Error(`Invalid natural chromatic index: ${naturalChromaticIndex}`);
  }

  const accidentalOffset = shortestModularDistance(CHROMATIC_SIZE, naturalChromaticIndex, chromaticIndex);
  const accidental = ACCIDENTALS.get(accidentalOffset);
  if (accidental === undefined) {
    throw new Error(
      `Cannot spell note from natural index ${naturalChromaticIndex} to chromatic index ${chromaticIndex}`
    );
  }

  return {
    natural,
    chromaticIndex,
    index: chromaticIndex,
    accidentalOffset,
    offset: accidentalOffset,
    name: `${natural.name}${accidental}` as NoteName,
    label: `${natural.name}${accidental}` as NoteName
  };
}

export function getIntervalName(interval: Interval): string {
  return `${INTERVAL_NAMES[interval.type]}${interval.ord + 1}`;
}

export function notesInScaleFamily(scaleFamily: ScaleFamily): number {
  return scaleFamily.intervals.filter(Boolean).length;
}

export function getScaleFamily(index: number): ScaleFamily {
  const scaleFamily = SCALE_FAMILIES.find((candidate) => candidate.index === index);
  if (!scaleFamily) {
    throw new Error(`Invalid scale family index: ${index}`);
  }
  return scaleFamily;
}

export function getMode(scaleFamily: ScaleFamily, modeIndex: number): Mode {
  const mode = scaleFamily.modes.find((candidate) => candidate.index === modeIndex);
  if (!mode) {
    throw new Error(`Invalid mode index ${modeIndex} for scale family ${scaleFamily.name}`);
  }
  return mode;
}

export function buildScaleCounter(mask: readonly boolean[], startAt = 0): Array<readonly [boolean, number]> {
  const noteCount = mask.filter(Boolean).length;
  let counter = (noteCount - startAt) % noteCount;

  return mask.map((isScaleNote) => {
    if (!isScaleNote) {
      return [false, 0] as const;
    }

    const value = counter;
    counter = (counter + 1) % noteCount;
    return [true, value] as const;
  });
}

export function generateScale(noteSpec: NoteSpec, mode: Mode, scaleFamily: ScaleFamily): ScaleNote[] {
  const chromatic = rotate(chromaticIndexes(), noteSpec.index);
  const naturals = rotate(NATURALS, noteSpec.natural.id);
  const scaleMask = rotate(scaleFamily.intervals, mode.index);
  const scaleCounter = buildScaleCounter(scaleMask);
  const isSevenNoteScale = notesInScaleFamily(scaleFamily) === 7;

  return chromatic.map((index, semitone) => {
    const [isScaleNote, counterNoteNumber] = scaleCounter[semitone] as readonly [boolean, number];
    const intervalCandidates = INTERVALS[semitone] as readonly Interval[];
    let noteNumber: number;
    let natural: NaturalNote;
    let interval: Interval;

    if (isScaleNote && isSevenNoteScale) {
      noteNumber = counterNoteNumber;
      natural = itemAt(naturals, noteNumber);
      interval = intervalCandidates.find((candidate) => candidate.ord === noteNumber) ?? intervalCandidates[0] as Interval;
    } else {
      interval = intervalCandidates[0] as Interval;
      noteNumber = isScaleNote ? counterNoteNumber : interval.ord;
      natural = itemAt(naturals, interval.ord);
    }

    return {
      note: createNoteSpec(natural.chromaticIndex, index),
      interval,
      intervalName: getIntervalName(interval),
      isScaleNote,
      isTonic: index === noteSpec.index,
      noteNumber
    };
  });
}

export function generateChordNumbers(
  scaleNotes: readonly ScaleNote[],
  mode: Mode,
  scaleFamily: ScaleFamily
): Chord[] {
  const romanNumerals = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];

  return scaleNotes.map((scaleNote) => {
    if (!scaleNote.isScaleNote) {
      return { romanNumeral: "", type: "Major" };
    }

    const nodes = generateNodes(scaleNotes, mode, scaleNote.note.index, [], 0, 0, scaleFamily, false);
    let roman = romanNumerals[scaleNote.noteNumber] as string;
    let suffix = "";
    let type: ChordType = "Minor";

    if (nodes.some((node) => node.scaleNote.isScaleNote && node.chordInterval.ord === 4 && node.chordInterval.type === "Dim")) {
      suffix = "°";
      type = "Diminished";
    } else if (
      nodes.some((node) => node.scaleNote.isScaleNote && node.chordInterval.ord === 4 && node.chordInterval.type === "Aug")
    ) {
      suffix = "+";
      type = "Augmented";
    } else if (
      nodes.some((node) => node.scaleNote.isScaleNote && node.chordInterval.ord === 2 && node.chordInterval.type === "Maj")
    ) {
      roman = roman.toUpperCase();
      type = "Major";
    }

    return { romanNumeral: `${roman}${suffix}`, type };
  });
}

export function generateDashboardNodes(options: {
  readonly noteSpec: NoteSpec;
  readonly mode: Mode;
  readonly scaleFamily: ScaleFamily;
  readonly chordIndex: number | null;
  readonly chordIntervals: readonly number[];
  readonly toggledNoteMask: number;
  readonly midiToggledNoteMask: number;
}): MusicNode[] {
  const scaleNotes = generateScale(options.noteSpec, options.mode, options.scaleFamily);
  const chords = generateChordNumbers(scaleNotes, options.mode, options.scaleFamily);
  const scaleWithChords = scaleNotes.map((scaleNote, index) => ({
    ...scaleNote,
    chord: chords[index] as Chord
  }));
  const chordIndex = options.chordIndex ?? options.noteSpec.index;

  return generateNodes(
    scaleWithChords,
    options.mode,
    chordIndex,
    options.chordIntervals,
    options.toggledNoteMask,
    options.midiToggledNoteMask,
    options.scaleFamily,
    options.chordIndex !== null
  );
}

function generateNodes(
  scaleNotes: readonly ScaleNote[],
  mode: Mode,
  chordIndex: number,
  chordIntervals: readonly number[],
  toggledNoteMask: number,
  midiToggledNoteMask: number,
  scaleFamily: ScaleFamily,
  chordSelected: boolean
): MusicNode[] {
  const chordIndexOffset = (chordIndex + CHROMATIC_SIZE - (scaleNotes[0] as ScaleNote).note.index) % CHROMATIC_SIZE;
  const intervalRows = rotate(INTERVALS, CHROMATIC_SIZE - chordIndexOffset);
  const scaleMask = rotate(scaleFamily.intervals, mode.index);
  const chordRoot = scaleNotes.find((scaleNote) => scaleNote.note.index === chordIndex);
  if (!chordRoot) {
    throw new Error(`Chord index is not represented in scale notes: ${chordIndex}`);
  }
  const scaleCounter = buildScaleCounter(scaleMask, chordRoot.noteNumber);

  return scaleNotes.map((scaleNote, index) => {
    const intervalCandidates = intervalRows[index] as readonly Interval[];
    const [, scaleCounterIndex] = scaleCounter[index] as readonly [boolean, number];
    const chordInterval = scaleNote.isScaleNote
      ? intervalCandidates.find((candidate) => candidate.ord === scaleCounterIndex) ?? intervalCandidates[0] as Interval
      : intervalCandidates[0] as Interval;

    return {
      scaleNote,
      chordInterval,
      intervalName: getIntervalName(chordInterval),
      isChordRoot: chordSelected && chordInterval.ord === 0 && chordInterval.type === "Nat",
      toggle: calculateToggle(chordInterval, scaleNote, chordSelected, toggledNoteMask, chordIntervals),
      midiToggle: hasBit(midiToggledNoteMask, scaleNote.note.index)
    };
  });
}

function calculateToggle(
  activeInterval: Interval,
  scaleNote: ScaleNote,
  chordSelected: boolean,
  toggledNoteMask: number,
  chordIntervals: readonly number[]
): boolean {
  if (toggledNoteMask === 0) {
    return chordSelected && scaleNote.isScaleNote && chordIntervals.some((interval) => activeInterval.ord === interval);
  }

  return hasBit(toggledNoteMask, scaleNote.note.index);
}

export function hasBit(mask: number, index: number): boolean {
  return (mask & 2 ** index) !== 0;
}

export function toggleBit(mask: number, index: number): number {
  return mask ^ 2 ** index;
}

export function indexesFromBitmask(mask: number): number[] {
  const indexes: number[] = [];
  for (let index = 0; mask > 0; index++) {
    if ((mask & 1) === 1) {
      indexes.push(index);
    }
    mask >>= 1;
  }
  return indexes;
}

export function bitmaskFromIndexes(indexes: readonly number[]): number {
  return indexes.reduce((mask, index) => mask | 2 ** index, 0);
}

export function circleOfFifths(startIndex = 0): number[] {
  return Array.from({ length: CHROMATIC_SIZE }, (_, step) => (startIndex + step * 7) % CHROMATIC_SIZE);
}

export function chromaticIndexes(): number[] {
  return Array.from({ length: CHROMATIC_SIZE }, (_, index) => index);
}

export function chromaticIndexToMidi(chromaticIndex: number, octave: number): number {
  return ((chromaticIndex + 9) % CHROMATIC_SIZE) + octave * CHROMATIC_SIZE + CHROMATIC_SIZE;
}

export type TuningInfo = {
  readonly tuning: string;
  readonly dots: readonly (readonly [number, number])[];
  readonly description: string;
  readonly octave?: readonly number[];
};

export type StringInfo = {
  readonly index: number;
  readonly midiNote: number;
};

export type Tuning = {
  readonly index: number;
  readonly tuning: string;
  readonly dots: readonly (readonly [number, number])[];
  readonly description: string;
  readonly notes: readonly StringInfo[];
};

const GUITAR_DOTS: readonly (readonly [number, number])[] = [
  [3, 0],
  [5, 0],
  [7, 0],
  [9, 0],
  [12, -1],
  [12, 1],
  [15, 0]
];

const VIOLA_DOTS: readonly (readonly [number, number])[] = [
  [2, 0],
  [4, 0],
  [5, 0],
  [7, 0],
  [12, -1],
  [12, 1]
];

export const TUNING_INFOS: readonly TuningInfo[] = [
  { tuning: "EADGBE", dots: GUITAR_DOTS, description: "Guitar Standard", octave: [2, 2, 3, 3, 3, 4] },
  { tuning: "EADGCF", dots: GUITAR_DOTS, description: "All Fourths", octave: [2, 2, 3, 3, 4, 4] },
  { tuning: "CGDAEB", dots: GUITAR_DOTS, description: "All Fifths", octave: [2, 2, 3, 3, 4, 4] },
  { tuning: "BFBFBF", dots: GUITAR_DOTS, description: "Augmented Fourths", octave: [1, 2, 2, 3, 3, 4] },
  { tuning: "DADGBE", dots: GUITAR_DOTS, description: "Guitar Drop D", octave: [2, 2, 3, 3, 3, 4] },
  { tuning: "DADGAD", dots: GUITAR_DOTS, description: "Celtic", octave: [2, 2, 3, 3, 3, 4] },
  { tuning: "CGDAEG", dots: GUITAR_DOTS, description: "Guitar Fripp NST", octave: [2, 2, 3, 3, 4, 4] },
  { tuning: "BEADGBE", dots: GUITAR_DOTS, description: "Guitar 7 string", octave: [1, 2, 2, 3, 3, 3, 4] },
  { tuning: "DABEAB", dots: GUITAR_DOTS, description: "Guitar Portuguese" },
  { tuning: "DGDGBD", dots: GUITAR_DOTS, description: "Guitar Open G", octave: [2, 2, 3, 3, 3, 4] },
  { tuning: "EADGDG", dots: GUITAR_DOTS, description: "Guitar Convert", octave: [2, 2, 3, 3, 4, 4] },
  { tuning: "E♭A♭D♭G♭B♭E♭", dots: GUITAR_DOTS, description: "Guitar E♭ (Hendrix)", octave: [2, 2, 3, 3, 3, 4] },
  { tuning: "CFA♯D♯GC", dots: GUITAR_DOTS, description: "C Standard", octave: [2, 2, 2, 3, 3, 4] },
  { tuning: "BEADF♯B", dots: GUITAR_DOTS, description: "Baritone B", octave: [1, 2, 2, 3, 3, 3] },
  { tuning: "ADGCEA", dots: GUITAR_DOTS, description: "Baritone A", octave: [1, 2, 2, 3, 3, 3] },
  { tuning: "EADG", dots: GUITAR_DOTS, description: "Bass Standard", octave: [1, 1, 2, 2] },
  { tuning: "DADG", dots: GUITAR_DOTS, description: "Bass Drop D", octave: [1, 1, 2, 2] },
  { tuning: "EADGC", dots: GUITAR_DOTS, description: "Bass 5 Strings Standard High", octave: [1, 1, 2, 2, 3] },
  { tuning: "BEADG", dots: GUITAR_DOTS, description: "Bass 5 Strings Standard Low", octave: [0, 1, 1, 2, 2] },
  { tuning: "BEADGC", dots: GUITAR_DOTS, description: "Bass 6 Strings Standard", octave: [0, 1, 1, 2, 2, 3] },
  { tuning: "BEADGCF", dots: GUITAR_DOTS, description: "Bass 7 Strings Standard", octave: [0, 1, 1, 2, 2, 3, 3] },
  { tuning: "DGBD", dots: GUITAR_DOTS, description: "Banjo", octave: [3, 3, 3, 4] },
  { tuning: "DGBD", dots: GUITAR_DOTS, description: "Cavaquinho" },
  { tuning: "GCEA", dots: GUITAR_DOTS, description: "Ukulele C", octave: [4, 4, 4, 4] },
  { tuning: "CGDA", dots: VIOLA_DOTS, description: "Cello", octave: [2, 2, 3, 3] },
  { tuning: "GDAE", dots: VIOLA_DOTS, description: "Violin", octave: [3, 4, 4, 5] },
  { tuning: "CGDA", dots: VIOLA_DOTS, description: "Viola", octave: [3, 3, 4, 4] }
];

export const TUNINGS: readonly Tuning[] = TUNING_INFOS.map((info, index) => ({
  index,
  tuning: info.tuning,
  dots: info.dots,
  description: info.description,
  notes: parseTuning(info)
}));

export function parseTuning(info: TuningInfo): StringInfo[] {
  const tokens: string[] = [];
  let lastWasNatural = false;

  for (const char of info.tuning) {
    if ("ABCDEFG".includes(char)) {
      tokens.push(char);
      lastWasNatural = true;
    } else if ("♯♭".includes(char) && lastWasNatural) {
      tokens[tokens.length - 1] = `${tokens[tokens.length - 1]}${char}`;
      lastWasNatural = false;
    } else {
      throw new Error(`Invalid tuning character: ${char}`);
    }
  }

  if (info.octave !== undefined && info.octave.length !== tokens.length) {
    throw new Error("octave length must match number of strings");
  }

  return tokens.map((token, index) => {
    const note = NOTES.find((candidate) => candidate.name === token);
    if (!note) {
      throw new Error(`Invalid tuning token: ${token}`);
    }

    return {
      index: note.index,
      midiNote: chromaticIndexToMidi(note.index, info.octave?.[index] ?? 3)
    };
  });
}
