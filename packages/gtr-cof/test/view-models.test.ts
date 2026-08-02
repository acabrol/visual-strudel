import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createCircleViewModel,
  createFretboardViewModel,
  createGtrCofModel,
  createModalViewModel,
  createSettingsViewModel,
  createThemeTokens,
  deriveGuitarDashboard,
  update
} from "../src/index.ts";

describe("renderer-independent view models", () => {
  it("creates circle segment data", () => {
    const dashboard = deriveGuitarDashboard(createGtrCofModel());
    const circle = createCircleViewModel(dashboard, "fifths");

    assert.equal(circle.title, "Circle of Fifths");
    assert.deepEqual(circle.indexes.slice(0, 4), [3, 10, 5, 0]);
    assert.deepEqual(circle.segments[0], {
      index: 3,
      noteLabel: "C",
      intervalLabel: "1",
      chordLabel: "I",
      isScaleNote: true,
      isTonic: true,
      isToggled: false,
      isChordRoot: false,
      chordType: "Major"
    });
  });

  it("creates fretboard string/note data", () => {
    const dashboard = deriveGuitarDashboard(createGtrCofModel());
    const fretboard = createFretboardViewModel(dashboard, 4);

    assert.equal(fretboard.title, "EADGBE Guitar Standard");
    assert.equal(fretboard.strings.length, 6);
    assert.deepEqual(fretboard.strings[0]?.notes.map((note) => [note.fret, note.chromaticIndex, note.label]), [
      [0, 7, "E"],
      [1, 8, "F"],
      [2, 9, ""],
      [3, 10, "G"]
    ]);
  });

  it("creates settings, modal, and theme models", () => {
    const model = update(createGtrCofModel(), { id: "ModalStateChange", modalState: "circle-settings" });
    const dashboard = deriveGuitarDashboard(model);

    assert.deepEqual(createSettingsViewModel(dashboard).tonic, {
      chromaticIndex: 3,
      naturalChromaticIndex: 3,
      label: "C"
    });
    assert.equal(createSettingsViewModel(dashboard).strudelSound, "auto");
    assert.deepEqual(createModalViewModel(dashboard), { state: "circle-settings", isOpen: true });
    assert.deepEqual(createThemeTokens("dark"), {
      theme: "dark",
      background: "#101214",
      foreground: "#f4f6f8",
      accent: "#5fb3ff",
      muted: "#8a949e"
    });
  });
});
