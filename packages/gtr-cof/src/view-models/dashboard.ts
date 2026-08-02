import {
  chromaticIndexes,
  circleOfFifths,
  createNoteSpec,
  type MusicNode,
  type Tuning
} from "../core/music.ts";
import type { GuitarDashboardState, ModalState, Theme } from "../core/state.ts";
import type { DashboardViewModel } from "../app/model.ts";

export type CircleKind = "chromatic" | "fifths";

export type CircleSegmentView = {
  readonly index: number;
  readonly noteLabel: string;
  readonly intervalLabel: string;
  readonly chordLabel: string;
  readonly isScaleNote: boolean;
  readonly isTonic: boolean;
  readonly isToggled: boolean;
  readonly isChordRoot: boolean;
  readonly chordType: string;
};

export type CircleViewModel = {
  readonly kind: CircleKind;
  readonly title: string;
  readonly indexes: readonly number[];
  readonly segments: readonly CircleSegmentView[];
};

export type FretboardNoteView = {
  readonly stringIndex: number;
  readonly fret: number;
  readonly chromaticIndex: number;
  readonly midiNote: number;
  readonly label: string;
  readonly isScaleNote: boolean;
  readonly isTonic: boolean;
  readonly isToggled: boolean;
  readonly isMidiToggled: boolean;
};

export type FretboardStringView = {
  readonly stringIndex: number;
  readonly open: {
    readonly chromaticIndex: number;
    readonly midiNote: number;
  };
  readonly notes: readonly FretboardNoteView[];
};

export type FretboardViewModel = {
  readonly title: string;
  readonly tuning: Tuning;
  readonly fretCount: number;
  readonly isLeftHanded: boolean;
  readonly isNutFlipped: boolean;
  readonly strings: readonly FretboardStringView[];
};

export type SettingsViewModel = {
  readonly scaleFamilyIndex: number;
  readonly modeIndex: number;
  readonly tonic: {
    readonly chromaticIndex: number;
    readonly naturalChromaticIndex: number;
    readonly label: string;
  };
  readonly selectedChordChromaticIndex: number | null;
  readonly selectedChordDegrees: readonly number[];
  readonly tuningIndex: number;
  readonly fretboardLabelType: string;
  readonly circleStartsAtC: boolean;
  readonly soundEnabled: boolean;
  readonly strudelSound: string;
  readonly theme: Theme;
};

export type ModalViewModel = {
  readonly state: ModalState;
  readonly isOpen: boolean;
};

export type ThemeTokens = {
  readonly theme: Theme;
  readonly background: string;
  readonly foreground: string;
  readonly accent: string;
  readonly muted: string;
};

export function createCircleViewModel(dashboard: DashboardViewModel, kind: CircleKind): CircleViewModel {
  const baseIndexes = kind === "fifths" ? circleOfFifths() : chromaticIndexes();
  const indexes = dashboard.state.circleStartsAtC ? baseIndexes.map((index) => (index + 3) % 12) : baseIndexes;
  const nodeByIndex = new Map(dashboard.nodes.map((node) => [node.scaleNote.note.index, node]));

  return {
    kind,
    title: kind === "fifths" ? "Circle of Fifths" : "Chromatic",
    indexes,
    segments: indexes.map((index) => {
      const node = getNode(nodeByIndex, index);
      return {
        index,
        noteLabel: node.scaleNote.note.name,
        intervalLabel: node.intervalName,
        chordLabel: node.scaleNote.chord?.romanNumeral ?? "",
        isScaleNote: node.scaleNote.isScaleNote,
        isTonic: node.scaleNote.isTonic,
        isToggled: node.toggle,
        isChordRoot: node.isChordRoot,
        chordType: node.scaleNote.chord?.type ?? "Major"
      };
    })
  };
}

export function createFretboardViewModel(dashboard: DashboardViewModel, fretCount = 16): FretboardViewModel {
  const { state, tuning } = dashboard;
  const nodeByIndex = new Map(dashboard.nodes.map((node) => [node.scaleNote.note.index, node]));
  const stringOrder = state.isNutFlipped ? tuning.notes : [...tuning.notes].reverse();
  const title =
    `${tuning.tuning} ${tuning.description}` +
    (state.isLeftHanded ? ", Left Handed" : "") +
    (state.isNutFlipped ? ", Nut Flipped" : "");

  return {
    title,
    tuning,
    fretCount,
    isLeftHanded: state.isLeftHanded,
    isNutFlipped: state.isNutFlipped,
    strings: stringOrder.map((open, stringIndex) => ({
      stringIndex,
      open: {
        chromaticIndex: open.index,
        midiNote: open.midiNote
      },
      notes: Array.from({ length: fretCount }, (_, fret) => {
        const chromaticIndex = (open.index + fret) % 12;
        const node = getNode(nodeByIndex, chromaticIndex);
        return {
          stringIndex,
          fret,
          chromaticIndex,
          midiNote: open.midiNote + fret,
          label: fretboardLabel(node, state),
          isScaleNote: node.scaleNote.isScaleNote,
          isTonic: node.scaleNote.isTonic,
          isToggled: node.toggle,
          isMidiToggled: node.midiToggle
        };
      })
    }))
  };
}

export function createSettingsViewModel({ state }: DashboardViewModel): SettingsViewModel {
  const tonic = createNoteSpec(state.tonicNaturalChromaticIndex, state.tonicChromaticIndex);
  return {
    scaleFamilyIndex: state.scaleFamilyIndex,
    modeIndex: state.modeIndex,
    tonic: {
      chromaticIndex: tonic.index,
      naturalChromaticIndex: tonic.natural.chromaticIndex,
      label: tonic.name
    },
    selectedChordChromaticIndex: state.selectedChordChromaticIndex,
    selectedChordDegrees: state.selectedChordDegrees,
    tuningIndex: state.tuningIndex,
    fretboardLabelType: state.fretboardLabelType,
    circleStartsAtC: state.circleStartsAtC,
    soundEnabled: state.soundEnabled,
    strudelSound: state.strudelSound,
    theme: state.theme
  };
}

export function createModalViewModel({ state }: DashboardViewModel): ModalViewModel {
  return {
    state: state.modalState,
    isOpen: state.modalState !== "closed"
  };
}

export function createThemeTokens(theme: Theme): ThemeTokens {
  return theme === "dark"
    ? {
        theme,
        background: "#101214",
        foreground: "#f4f6f8",
        accent: "#5fb3ff",
        muted: "#8a949e"
      }
    : {
        theme,
        background: "#ffffff",
        foreground: "#1f2328",
        accent: "#0969da",
        muted: "#6e7781"
      };
}

function getNode(nodes: ReadonlyMap<number, MusicNode>, index: number): MusicNode {
  const node = nodes.get(index);
  if (!node) {
    throw new Error(`Missing music node for chromatic index: ${index}`);
  }
  return node;
}

function fretboardLabel(node: MusicNode, state: GuitarDashboardState): string {
  if (!node.scaleNote.isScaleNote && !node.toggle) {
    return "";
  }

  switch (state.fretboardLabelType) {
    case "None":
      return "";
    case "NoteName":
      return node.scaleNote.note.name;
    case "Interval":
      return node.intervalName;
    default: {
      const exhaustive: never = state.fretboardLabelType;
      return exhaustive;
    }
  }
}
