export type RhythmTrack = {
  readonly id: string;
  readonly label: string;
  readonly sound: string;
  readonly midiKey: number;
  readonly color: string;
  readonly subdivisions: number;
  readonly steps: readonly boolean[];
};

export type RhythmCycleModel = {
  readonly tempoMpm: number;
  readonly tracks: readonly RhythmTrack[];
};

export type RhythmTrackInput = Partial<Omit<RhythmTrack, 'steps'>> & {
  readonly steps?: readonly boolean[];
};

export type RhythmCycleModelInput = Partial<Omit<RhythmCycleModel, 'tracks'>> & {
  readonly tracks?: readonly RhythmTrackInput[];
};

export const MIN_TEMPO_MPM = 1;
export const MAX_TEMPO_MPM = 99;
export const MIN_SUBDIVISIONS = 1;
export const MAX_SUBDIVISIONS = 48;

export const DEFAULT_TRACKS: readonly RhythmTrack[] = [
  {
    id: 'snare',
    label: 'Snare Drum',
    sound: 'sd',
    midiKey: 38,
    color: '#EA0437',
    subdivisions: 8,
    steps: Array(8).fill(false),
  },
  {
    id: 'kick',
    label: 'Kick Drum',
    sound: 'bd',
    midiKey: 36,
    color: '#00AB39',
    subdivisions: 8,
    steps: Array(8).fill(false),
  },
  {
    id: 'hihat',
    label: 'Hi-Hat',
    sound: 'hh',
    midiKey: 44,
    color: '#0085ca',
    subdivisions: 16,
    steps: Array(16).fill(false),
  },
];

export function createRhythmCycleModel(input: RhythmCycleModelInput = {}): RhythmCycleModel {
  const tracks = input.tracks ?? DEFAULT_TRACKS;
  return {
    tempoMpm: clampTempo(input.tempoMpm ?? 30),
    tracks: tracks.map((track, index) => createRhythmTrack({ ...DEFAULT_TRACKS[index], ...track })),
  };
}

export function createRhythmTrack(input: RhythmTrackInput): RhythmTrack {
  const subdivisions = clampSubdivisions(input.subdivisions ?? input.steps?.length ?? 8);
  return {
    id: input.id ?? 'track',
    label: input.label ?? 'Track',
    sound: input.sound ?? 'bd',
    midiKey: input.midiKey ?? 36,
    color: input.color ?? '#888888',
    subdivisions,
    steps: normalizeSteps(input.steps ?? [], subdivisions),
  };
}

export function normalizeSteps(steps: readonly boolean[], subdivisions: number): readonly boolean[] {
  const result = Array(clampSubdivisions(subdivisions)).fill(false);
  for (let index = 0; index < Math.min(result.length, steps.length); index++) {
    result[index] = Boolean(steps[index]);
  }
  return result;
}

export function clampTempo(value: number): number {
  return clampInteger(value, MIN_TEMPO_MPM, MAX_TEMPO_MPM);
}

export function clampSubdivisions(value: number): number {
  return clampInteger(value, MIN_SUBDIVISIONS, MAX_SUBDIVISIONS);
}

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, Math.trunc(value)));
}
