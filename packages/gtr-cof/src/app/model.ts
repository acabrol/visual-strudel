import {
  createNoteSpec,
  generateDashboardNodes,
  getMode,
  getScaleFamily,
  type Mode,
  type MusicNode,
  type ScaleFamily,
  TUNINGS,
  type Tuning
} from "../core/music.ts";
import { DEFAULT_STATE, type GuitarDashboardState, validateState } from "../core/state.ts";

export type GuitarDashboardModel = {
  readonly state: GuitarDashboardState;
  readonly music: {
    readonly scaleFamily: ScaleFamily;
    readonly mode: Mode;
    readonly nodes: readonly MusicNode[];
  };
};

export function createGtrCofModel(state: Partial<GuitarDashboardState> = {}): GuitarDashboardModel {
  const nextState = validateState({
    ...DEFAULT_STATE,
    ...state
  });
  const scaleFamily = getScaleFamily(nextState.scaleFamilyIndex);
  const mode = getMode(scaleFamily, nextState.modeIndex);
  const noteSpec = createNoteSpec(nextState.tonicNaturalChromaticIndex, nextState.tonicChromaticIndex);
  const nodes = generateDashboardNodes({
    noteSpec,
    mode,
    scaleFamily,
    chordIndex: nextState.selectedChordChromaticIndex,
    chordIntervals: nextState.selectedChordDegrees,
    toggledNoteMask: nextState.toggledNoteMask,
    midiToggledNoteMask: nextState.midiToggledNoteMask
  });

  return {
    state: {
      ...nextState,
      toggledNoteMask: nodes
        .filter((node) => node.toggle)
        .map((node) => node.scaleNote.note.index)
        .reduce((mask, index) => mask + 2 ** index, 0)
    },
    music: {
      scaleFamily,
      mode,
      nodes
    }
  };
}

export type DashboardViewModel = {
  readonly state: GuitarDashboardState;
  readonly scaleFamily: ScaleFamily;
  readonly mode: Mode;
  readonly nodes: readonly MusicNode[];
  readonly tuning: Tuning;
};

export function deriveGuitarDashboard(model: GuitarDashboardModel): DashboardViewModel {
  const tuning = TUNINGS[model.state.tuningIndex];
  if (!tuning) {
    throw new Error(`Invalid tuning index: ${model.state.tuningIndex}`);
  }

  return {
    state: model.state,
    scaleFamily: model.music.scaleFamily,
    mode: model.music.mode,
    nodes: model.music.nodes,
    tuning
  };
}
