import type { Mode, NoteSpec, ScaleFamily } from "../core/music.ts";
import type { StrudelSound } from "../core/strudel-sounds.ts";
import type { FretboardLabelType, ModalState, Theme } from "../core/state.ts";

export type SequenceEvent = {
  readonly timestamp: number;
  readonly midiNotes: readonly number[];
};

export type GtrCofMessage =
  | { readonly id: "TonicChanged"; readonly noteSpec: NoteSpec }
  | { readonly id: "ModeChanged"; readonly mode: Mode }
  | { readonly id: "ChordChanged"; readonly chordIndex: number }
  | { readonly id: "Toggle"; readonly index: number; readonly midiNote?: number }
  | { readonly id: "ChordIntervalChange"; readonly chordIntervals: readonly number[] }
  | { readonly id: "ScaleFamilyChange"; readonly scaleFamily: ScaleFamily }
  | { readonly id: "TuningChanged"; readonly index: number }
  | { readonly id: "LeftHandedFretboard"; readonly isLeftHanded: boolean }
  | { readonly id: "FlipNut"; readonly isNutFlipped: boolean }
  | { readonly id: "FretboardLabelChange"; readonly labelType: FretboardLabelType }
  | { readonly id: "SetCToNoon"; readonly isC: boolean }
  | { readonly id: "ModalStateChange"; readonly modalState: ModalState }
  | { readonly id: "Play"; readonly sequence: readonly SequenceEvent[] }
  | { readonly id: "ToggleSound" }
  | { readonly id: "StrudelSoundChanged"; readonly sound: StrudelSound }
  | { readonly id: "Theme"; readonly theme?: Theme };
