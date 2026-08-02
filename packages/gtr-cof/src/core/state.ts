export type FretboardLabelType = "None" | "NoteName" | "Interval";
export type ModalState = "closed" | "guitar-settings" | "circle-settings";
export type Theme = "light" | "dark";
import { AUTO_STRUDEL_SOUND, isStrudelSound, type StrudelSound } from "./strudel-sounds.ts";

export type GuitarDashboardState = {
  readonly tonicChromaticIndex: number;
  readonly tonicNaturalChromaticIndex: number;
  readonly selectedChordChromaticIndex: number | null;
  readonly selectedChordDegrees: readonly number[];
  readonly toggledNoteMask: number;
  readonly scaleFamilyIndex: number;
  readonly modeIndex: number;
  readonly midiToggledNoteMask: number;
  readonly isLeftHanded: boolean;
  readonly isNutFlipped: boolean;
  readonly fretboardLabelType: FretboardLabelType;
  readonly circleStartsAtC: boolean;
  readonly tuningIndex: number;
  readonly modalState: ModalState;
  readonly soundEnabled: boolean;
  readonly strudelSound: StrudelSound;
  readonly theme: Theme;
};

export const DEFAULT_STATE: GuitarDashboardState = {
  tonicChromaticIndex: 3,
  tonicNaturalChromaticIndex: 3,
  selectedChordChromaticIndex: null,
  selectedChordDegrees: [0, 2, 4],
  toggledNoteMask: 0,
  scaleFamilyIndex: 0,
  modeIndex: 0,
  midiToggledNoteMask: 0,
  isLeftHanded: false,
  isNutFlipped: false,
  fretboardLabelType: "NoteName",
  circleStartsAtC: true,
  tuningIndex: 0,
  modalState: "closed",
  soundEnabled: true,
  strudelSound: AUTO_STRUDEL_SOUND,
  theme: "light"
};

export type LegacyGtrCofState = {
  readonly index: number;
  readonly naturalIndex: number;
  readonly chordIndex: number;
  readonly chordIntervals: readonly number[];
  readonly toggledNotesBitmask: number;
  readonly scaleFamilyIndex: number;
  readonly modeIndex: number;
  readonly midiToggledNotesBitmask: number;
  readonly isLeftHanded: boolean;
  readonly isNutFlipped: boolean;
  readonly fretboardLabelType: FretboardLabelType;
  readonly circleIsCNoon: boolean;
  readonly tuningIndex: number;
  readonly modalState: ModalState;
  readonly sound: boolean;
  readonly strudelSound?: StrudelSound;
  readonly theme: Theme;
};

export function fromLegacyState(state: LegacyGtrCofState): GuitarDashboardState {
  return {
    tonicChromaticIndex: state.index,
    tonicNaturalChromaticIndex: state.naturalIndex,
    selectedChordChromaticIndex: state.chordIndex === -1 ? null : state.chordIndex,
    selectedChordDegrees: state.chordIntervals,
    toggledNoteMask: state.toggledNotesBitmask,
    scaleFamilyIndex: state.scaleFamilyIndex,
    modeIndex: state.modeIndex,
    midiToggledNoteMask: state.midiToggledNotesBitmask,
    isLeftHanded: state.isLeftHanded,
    isNutFlipped: state.isNutFlipped,
    fretboardLabelType: state.fretboardLabelType,
    circleStartsAtC: state.circleIsCNoon,
    tuningIndex: state.tuningIndex,
    modalState: state.modalState,
    soundEnabled: state.sound,
    strudelSound: state.strudelSound ?? AUTO_STRUDEL_SOUND,
    theme: state.theme
  };
}

export function toLegacyState(state: GuitarDashboardState): LegacyGtrCofState {
  return {
    index: state.tonicChromaticIndex,
    naturalIndex: state.tonicNaturalChromaticIndex,
    chordIndex: state.selectedChordChromaticIndex ?? -1,
    chordIntervals: state.selectedChordDegrees,
    toggledNotesBitmask: state.toggledNoteMask,
    scaleFamilyIndex: state.scaleFamilyIndex,
    modeIndex: state.modeIndex,
    midiToggledNotesBitmask: state.midiToggledNoteMask,
    isLeftHanded: state.isLeftHanded,
    isNutFlipped: state.isNutFlipped,
    fretboardLabelType: state.fretboardLabelType,
    circleIsCNoon: state.circleStartsAtC,
    tuningIndex: state.tuningIndex,
    modalState: state.modalState,
    sound: state.soundEnabled,
    strudelSound: state.strudelSound,
    theme: state.theme
  };
}

export function validateState(state: GuitarDashboardState): GuitarDashboardState {
  if (!Number.isInteger(state.tonicChromaticIndex) || state.tonicChromaticIndex < 0 || state.tonicChromaticIndex > 11) {
    throw new Error(`Invalid tonic chromatic index: ${state.tonicChromaticIndex}`);
  }
  if (
    !Number.isInteger(state.tonicNaturalChromaticIndex) ||
    ![0, 2, 3, 5, 7, 8, 10].includes(state.tonicNaturalChromaticIndex)
  ) {
    throw new Error(`Invalid tonic natural chromatic index: ${state.tonicNaturalChromaticIndex}`);
  }
  if (
    state.selectedChordChromaticIndex !== null &&
    (!Number.isInteger(state.selectedChordChromaticIndex) || state.selectedChordChromaticIndex < 0 || state.selectedChordChromaticIndex > 11)
  ) {
    throw new Error(`Invalid selected chord chromatic index: ${state.selectedChordChromaticIndex}`);
  }
  if (!["None", "NoteName", "Interval"].includes(state.fretboardLabelType)) {
    throw new Error(`Invalid fretboard label type: ${state.fretboardLabelType}`);
  }
  if (!["closed", "guitar-settings", "circle-settings"].includes(state.modalState)) {
    throw new Error(`Invalid modal state: ${state.modalState}`);
  }
  if (!["light", "dark"].includes(state.theme)) {
    throw new Error(`Invalid theme: ${state.theme}`);
  }
  if (!isStrudelSound(state.strudelSound)) {
    throw new Error(`Invalid Strudel sound: ${state.strudelSound}`);
  }

  return state;
}
