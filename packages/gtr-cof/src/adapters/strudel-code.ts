import type { DashboardViewModel } from "../app/model.ts";
import type { MusicNode } from "../core/music.ts";
import { AUTO_STRUDEL_SOUND } from "../core/strudel-sounds.ts";

export type StrudelCodeTarget = "scale" | "selected-chord" | "toggled-notes" | "dashboard";

export type StrudelScaleMapping = {
  readonly tonic: string;
  readonly scaleName: string;
  readonly scaleExpression: string;
  readonly status: "exact" | "approximate";
  readonly note?: string;
};

export type StrudelGeneratedCode = {
  readonly target: StrudelCodeTarget;
  readonly title: string;
  readonly code: string;
  readonly mapping: StrudelScaleMapping;
  readonly sound: string;
};

const MODE_SCALE_MAP = new Map<string, { readonly strudel: string; readonly status: "exact" | "approximate"; readonly note?: string }>([
  ["diatonic::Major / Ionian", { strudel: "major", status: "exact" }],
  ["diatonic::Lydian", { strudel: "lydian", status: "exact" }],
  ["diatonic::Mixolydian", { strudel: "mixolydian", status: "exact" }],
  ["diatonic::Dorian", { strudel: "dorian", status: "exact" }],
  ["diatonic::N Minor / Aeolian", { strudel: "minor", status: "exact", note: "Legacy Aeolian is emitted as Strudel minor." }],
  ["diatonic::Phrygian", { strudel: "phrygian", status: "exact" }],
  ["diatonic::Locrian", { strudel: "locrian", status: "exact" }],
  ["harmonic minor::Harmonic Minor", { strudel: "harmonic minor", status: "exact" }],
  ["jazz minor::Jazz Minor", { strudel: "melodic minor", status: "approximate", note: "Legacy jazz minor maps to Tonal melodic minor naming." }],
  ["whole tone::Whole Tone", { strudel: "whole tone", status: "exact" }],
  ["diminished::Diminished", { strudel: "diminished", status: "exact" }]
]);

export function getStrudelScaleMapping(dashboard: DashboardViewModel): StrudelScaleMapping {
  const tonic = toStrudelNoteName(dashboard.nodes.find((node) => node.scaleNote.isTonic)?.scaleNote.note.name ?? "C");
  const key = `${dashboard.scaleFamily.name}::${dashboard.mode.name}`;
  const mapped = MODE_SCALE_MAP.get(key) ?? {
    strudel: dashboard.mode.name.toLowerCase().replaceAll(" / ", " ").replaceAll(" ", ":"),
    status: "approximate" as const,
    note: "Mode is emitted from its display name; verify in Strudel/Tonal before relying on it."
  };

  return {
    tonic,
    scaleName: mapped.strudel,
    scaleExpression: `${tonic}:${mapped.strudel.replaceAll(" ", ":")}`,
    status: mapped.status,
    ...(mapped.note === undefined ? {} : { note: mapped.note })
  };
}

export function generateStrudelCode(dashboard: DashboardViewModel, target: StrudelCodeTarget = "dashboard"): StrudelGeneratedCode {
  const mapping = getStrudelScaleMapping(dashboard);
  const sound = getStrudelSoundForTuning(dashboard);

  switch (target) {
    case "scale":
      return {
        target,
        title: "Current Scale",
        mapping,
        sound,
        code: `note("${scaleDegrees(dashboard).join(" ")}").scale("${mapping.scaleExpression}").s("${sound}")`
      };
    case "selected-chord":
      return {
        target,
        title: "Selected Chord",
        mapping,
        sound,
        code: `note("${selectedChordDegrees(dashboard).join(",")}").scale("${mapping.scaleExpression}").s("${sound}")`
      };
    case "toggled-notes":
      return {
        target,
        title: "Toggled Fretboard Notes",
        mapping,
        sound,
        code: `note("${toggledNoteNames(dashboard).join(" ")}").s("${sound}")`
      };
    case "dashboard": {
      const lines = [
        `// ${dashboard.scaleFamily.name} / ${dashboard.mode.name}`,
        `// tuning: ${dashboard.tuning.description} / sound: ${sound}`,
        `stack(`,
        `  note("${scaleDegrees(dashboard).join(" ")}").scale("${mapping.scaleExpression}").s("${sound}"),`,
        `  note("${selectedChordDegrees(dashboard).join(",")}").scale("${mapping.scaleExpression}").s("${sound}").slow(2),`,
        `  note("${toggledNoteNames(dashboard).join(" ")}").s("${sound}").fast(2)`,
        `)`
      ];
      return { target, title: "Dashboard Pattern", mapping, sound, code: lines.join("\n") };
    }
    default: {
      const exhaustive: never = target;
      return exhaustive;
    }
  }
}

export function getStrudelSoundForTuning(dashboard: DashboardViewModel): string {
  if (dashboard.state.strudelSound !== AUTO_STRUDEL_SOUND) {
    return dashboard.state.strudelSound;
  }

  const description = dashboard.tuning.description.toLowerCase();
  if (description.includes("bass")) {
    return "gm_acoustic_bass";
  }
  if (description.includes("violin")) {
    return "gm_violin";
  }
  if (description.includes("viola")) {
    return "gm_viola";
  }
  if (description.includes("cello")) {
    return "gm_cello";
  }
  if (description.includes("banjo")) {
    return "gm_banjo";
  }
  if (description.includes("guitar") || description.includes("baritone") || description.includes("ukulele") || description.includes("cavaquinho")) {
    return "gm_acoustic_guitar_steel";
  }
  return "gm_acoustic_guitar_steel";
}

export function getUnsupportedStrudelScaleMappings(): readonly string[] {
  return [
    "Harmonic minor modes except Harmonic Minor",
    "Jazz minor modes except Jazz Minor",
    "Enharmonic spellings using double sharps or double flats"
  ];
}

function scaleDegrees(dashboard: DashboardViewModel): number[] {
  return dashboard.nodes.filter((node) => node.scaleNote.isScaleNote).map((node) => node.scaleNote.noteNumber);
}

function selectedChordDegrees(dashboard: DashboardViewModel): readonly number[] {
  const selected = dashboard.nodes.filter((node) => node.isChordRoot || node.toggle);
  if (dashboard.state.selectedChordChromaticIndex === null || selected.length === 0) {
    return dashboard.state.selectedChordDegrees;
  }

  return selected.map((node) => node.scaleNote.noteNumber);
}

function toggledNoteNames(dashboard: DashboardViewModel): string[] {
  const toggled = dashboard.nodes.filter((node) => node.toggle);
  const notes = toggled.length > 0 ? toggled : dashboard.nodes.filter((node) => node.scaleNote.isScaleNote);
  return notes.map(noteNameWithDefaultOctave);
}

function noteNameWithDefaultOctave(node: MusicNode): string {
  return `${toStrudelNoteName(node.scaleNote.note.name)}4`;
}

function toStrudelNoteName(note: string): string {
  return note.replaceAll("♯", "#").replaceAll("♭", "b").replaceAll("x", "##");
}
