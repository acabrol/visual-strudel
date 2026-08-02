import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  chromaticIndexToMidi,
  chromaticIndexes,
  circleOfFifths,
  createNoteSpec,
  generateChordNumbers,
  generateDashboardNodes,
  generateScale,
  getMode,
  getScaleFamily,
  indexesFromBitmask,
  notesInScaleFamily,
  parseTuning,
  SCALE_FAMILIES,
  shortestModularDistance
} from "../src/index.ts";

describe("modular helpers", () => {
  it("finds the shortest signed modular distance", () => {
    assert.equal(shortestModularDistance(12, 10, 1), 3);
    assert.equal(shortestModularDistance(12, 1, 10), -3);
    assert.equal(shortestModularDistance(12, 2, 14), 0);
  });
});

describe("music primitives", () => {
  it("spells notes from natural and chromatic indexes", () => {
    assert.equal(createNoteSpec(3, 3).name, "C");
    assert.equal(createNoteSpec(0, 1).name, "A♯");
    assert.equal(createNoteSpec(2, 1).name, "B♭");
  });

  it("returns circle and chromatic orderings", () => {
    assert.deepEqual(circleOfFifths(), [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]);
    assert.deepEqual(chromaticIndexes(), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it("converts gtr-cof chromatic index to MIDI note number", () => {
    assert.equal(chromaticIndexToMidi(0, 4), 69);
    assert.equal(chromaticIndexToMidi(3, 4), 60);
  });

  it("defines the legacy scale families", () => {
    assert.deepEqual(
      SCALE_FAMILIES.map((family) => [family.index, family.name, notesInScaleFamily(family)]),
      [
        [0, "diatonic", 7],
        [1, "harmonic minor", 7],
        [2, "jazz minor", 7],
        [3, "whole tone", 6],
        [4, "diminished", 8]
      ]
    );
  });

  it("generates C major notes", () => {
    const family = getScaleFamily(0);
    const mode = getMode(family, 0);
    const scale = generateScale(createNoteSpec(3, 3), mode, family);

    assert.deepEqual(
      scale.filter((note) => note.isScaleNote).map((note) => note.note.name),
      ["C", "D", "E", "F", "G", "A", "B"]
    );
  });

  it("generates F major spelling with Bb", () => {
    const family = getScaleFamily(0);
    const mode = getMode(family, 0);
    const scale = generateScale(createNoteSpec(8, 8), mode, family);

    assert.deepEqual(
      scale.filter((note) => note.isScaleNote).map((note) => note.note.name),
      ["F", "G", "A", "B♭", "C", "D", "E"]
    );
  });

  it("derives major-scale chord numbers", () => {
    const family = getScaleFamily(0);
    const mode = getMode(family, 0);
    const scale = generateScale(createNoteSpec(3, 3), mode, family);
    const chords = generateChordNumbers(scale, mode, family).filter((_, index) => scale[index]?.isScaleNote);

    assert.deepEqual(
      chords.map((chord) => [chord.romanNumeral, chord.type]),
      [
        ["I", "Major"],
        ["ii", "Minor"],
        ["iii", "Minor"],
        ["IV", "Major"],
        ["V", "Major"],
        ["vi", "Minor"],
        ["vii°", "Diminished"]
      ]
    );
  });

  it("derives selected chord overlays and toggle masks", () => {
    const family = getScaleFamily(0);
    const mode = getMode(family, 0);
    const nodes = generateDashboardNodes({
      noteSpec: createNoteSpec(3, 3),
      mode,
      scaleFamily: family,
      chordIndex: 3,
      chordIntervals: [0, 2, 4],
      toggledNoteMask: 0,
      midiToggledNoteMask: 0
    });

    assert.deepEqual(
      nodes.filter((node) => node.toggle).map((node) => node.scaleNote.note.name),
      ["C", "E", "G"]
    );
  });

  it("lists indexes from bitmasks", () => {
    assert.deepEqual(indexesFromBitmask(2 ** 0 | 2 ** 4 | 2 ** 7), [0, 4, 7]);
  });

  it("parses tuning strings with MIDI notes", () => {
    assert.deepEqual(parseTuning({ tuning: "EADGBE", dots: [], description: "test", octave: [2, 2, 3, 3, 3, 4] }), [
      { index: 7, midiNote: 40 },
      { index: 0, midiNote: 45 },
      { index: 5, midiNote: 50 },
      { index: 10, midiNote: 55 },
      { index: 2, midiNote: 59 },
      { index: 7, midiNote: 64 }
    ]);
  });
});
