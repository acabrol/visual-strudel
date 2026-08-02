import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createGtrCofModel,
  createNoteSpec,
  deriveGuitarDashboard,
  fromLegacyState,
  getScaleFamily,
  update
} from "../src/index.ts";

describe("app model", () => {
  it("derives default C major dashboard data", () => {
    const model = createGtrCofModel();
    const dashboard = deriveGuitarDashboard(model);

    assert.equal(dashboard.state.tonicChromaticIndex, 3);
    assert.equal(dashboard.state.selectedChordChromaticIndex, null);
    assert.equal(dashboard.mode.name, "Major / Ionian");
    assert.equal(dashboard.tuning.description, "Guitar Standard");
    assert.deepEqual(
      dashboard.nodes.filter((node) => node.scaleNote.isScaleNote).map((node) => node.scaleNote.note.name),
      ["C", "D", "E", "F", "G", "A", "B"]
    );
  });

  it("migrates legacy state names", () => {
    const state = fromLegacyState({
      index: 5,
      naturalIndex: 5,
      chordIndex: -1,
      chordIntervals: [0, 2, 4],
      toggledNotesBitmask: 0,
      scaleFamilyIndex: 0,
      modeIndex: 0,
      midiToggledNotesBitmask: 0,
      isLeftHanded: true,
      isNutFlipped: false,
      fretboardLabelType: "Interval",
      circleIsCNoon: false,
      tuningIndex: 1,
      modalState: "guitar-settings",
      sound: false,
      theme: "dark"
    });

    assert.equal(state.tonicChromaticIndex, 5);
    assert.equal(state.selectedChordChromaticIndex, null);
    assert.equal(state.isLeftHanded, true);
    assert.equal(state.soundEnabled, false);
    assert.equal(state.strudelSound, "auto");
  });

  it("updates tonic and clears selected chord", () => {
    const model = createGtrCofModel({ selectedChordChromaticIndex: 3 });
    const result = update(model, { id: "TonicChanged", noteSpec: createNoteSpec(0, 0) });

    assert.equal(result.state.tonicChromaticIndex, 0);
    assert.equal(result.state.selectedChordChromaticIndex, null);
  });

  it("toggles chord selection and derives selected triad notes", () => {
    const model = createGtrCofModel();
    const result = update(model, { id: "ChordChanged", chordIndex: 3 });

    assert.equal(result.state.selectedChordChromaticIndex, 3);
    assert.deepEqual(
      result.music.nodes.filter((node) => node.toggle).map((node) => node.scaleNote.note.name),
      ["C", "E", "G"]
    );

    const cleared = update(result, { id: "ChordChanged", chordIndex: 3 });
    assert.equal(cleared.state.selectedChordChromaticIndex, null);
  });

  it("changes scale family and switches to the family default mode", () => {
    const harmonicMinor = getScaleFamily(1);
    const result = update(createGtrCofModel({ selectedChordChromaticIndex: 3 }), {
      id: "ScaleFamilyChange",
      scaleFamily: harmonicMinor
    });

    assert.equal(result.state.scaleFamilyIndex, 1);
    assert.equal(result.state.modeIndex, harmonicMinor.defaultModeIndex);
    assert.equal(result.state.selectedChordChromaticIndex, null);
  });

  it("changes mode and clears selected chord", () => {
    const family = getScaleFamily(0);
    const dorian = family.modes.find((mode) => mode.name === "Dorian");
    assert.ok(dorian);

    const result = update(createGtrCofModel({ selectedChordChromaticIndex: 3 }), {
      id: "ModeChanged",
      mode: dorian
    });

    assert.equal(result.state.modeIndex, dorian.index);
    assert.equal(result.state.selectedChordChromaticIndex, null);
  });

  it("toggles note bitmasks", () => {
    const toggled = update(createGtrCofModel(), { id: "Toggle", index: 7 });
    assert.equal((toggled.state.toggledNoteMask & 2 ** 7) !== 0, true);

    const untoggled = update(toggled, { id: "Toggle", index: 7 });
    assert.equal((untoggled.state.toggledNoteMask & 2 ** 7) !== 0, false);
  });

  it("changes chord intervals and recalculates active chord toggles", () => {
    const selectedChord = update(createGtrCofModel(), { id: "ChordChanged", chordIndex: 3 });
    const seventh = update(selectedChord, { id: "ChordIntervalChange", chordIntervals: [0, 2, 4, 6] });

    assert.deepEqual(
      seventh.music.nodes.filter((node) => node.toggle).map((node) => node.scaleNote.note.name),
      ["C", "E", "G", "B"]
    );
  });

  it("keeps Play as a no-op model transition", () => {
    const model = createGtrCofModel();
    assert.equal(update(model, { id: "Play", sequence: [{ timestamp: 0, midiNotes: [60] }] }), model);
  });

  it("updates presentation-only state", () => {
    const model = createGtrCofModel();
    assert.equal(update(model, { id: "LeftHandedFretboard", isLeftHanded: true }).state.isLeftHanded, true);
    assert.equal(update(model, { id: "FlipNut", isNutFlipped: true }).state.isNutFlipped, true);
    assert.equal(update(model, { id: "FretboardLabelChange", labelType: "Interval" }).state.fretboardLabelType, "Interval");
    assert.equal(update(model, { id: "SetCToNoon", isC: false }).state.circleStartsAtC, false);
    assert.equal(update(model, { id: "ModalStateChange", modalState: "circle-settings" }).state.modalState, "circle-settings");
    assert.equal(update(model, { id: "TuningChanged", index: 2 }).state.tuningIndex, 2);
    assert.equal(update(model, { id: "ToggleSound" }).state.soundEnabled, false);
    assert.equal(update(model, { id: "StrudelSoundChanged", sound: "supersaw" }).state.strudelSound, "supersaw");
    assert.equal(update(model, { id: "Theme" }).state.theme, "dark");
  });
});
