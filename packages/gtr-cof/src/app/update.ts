import { toggleBit } from "../core/music.ts";
import type { GuitarDashboardModel } from "./model.ts";
import { createGtrCofModel } from "./model.ts";
import type { GtrCofMessage } from "./messages.ts";

export function update(model: GuitarDashboardModel, message: GtrCofMessage): GuitarDashboardModel {
  const state = model.state;

  switch (message.id) {
    case "TonicChanged":
      return createGtrCofModel({
        ...state,
        tonicChromaticIndex: message.noteSpec.index,
        tonicNaturalChromaticIndex: message.noteSpec.natural.chromaticIndex,
        selectedChordChromaticIndex: null
      });
    case "ModeChanged":
      return createGtrCofModel({
        ...state,
        modeIndex: message.mode.index,
        selectedChordChromaticIndex: null
      });
    case "ChordChanged":
      return createGtrCofModel({
        ...state,
        selectedChordChromaticIndex: message.chordIndex === state.selectedChordChromaticIndex ? null : message.chordIndex,
        toggledNoteMask: 0
      });
    case "Toggle":
      return createGtrCofModel({
        ...state,
        toggledNoteMask: toggleBit(state.toggledNoteMask, message.index)
      });
    case "ChordIntervalChange":
      return createGtrCofModel({
        ...state,
        selectedChordDegrees: message.chordIntervals,
        toggledNoteMask: state.selectedChordChromaticIndex === null ? state.toggledNoteMask : 0
      });
    case "ScaleFamilyChange":
      return createGtrCofModel({
        ...state,
        scaleFamilyIndex: message.scaleFamily.index,
        modeIndex: message.scaleFamily.defaultModeIndex,
        selectedChordChromaticIndex: null
      });
    case "TuningChanged":
      return createGtrCofModel({ ...state, tuningIndex: message.index });
    case "LeftHandedFretboard":
      return createGtrCofModel({ ...state, isLeftHanded: message.isLeftHanded });
    case "FlipNut":
      return createGtrCofModel({ ...state, isNutFlipped: message.isNutFlipped });
    case "FretboardLabelChange":
      return createGtrCofModel({ ...state, fretboardLabelType: message.labelType });
    case "SetCToNoon":
      return createGtrCofModel({ ...state, circleStartsAtC: message.isC });
    case "ModalStateChange":
      return createGtrCofModel({ ...state, modalState: message.modalState });
    case "Play":
      return model;
    case "ToggleSound":
      return createGtrCofModel({ ...state, soundEnabled: !state.soundEnabled });
    case "StrudelSoundChanged":
      return createGtrCofModel({ ...state, strudelSound: message.sound });
    case "Theme":
      return createGtrCofModel({ ...state, theme: state.theme === "dark" ? "light" : "dark" });
    default: {
      const exhaustive: never = message;
      return exhaustive;
    }
  }
}
