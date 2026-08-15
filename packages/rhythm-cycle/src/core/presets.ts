import type { RhythmTrack } from './model.ts';

export type RhythmPreset = {
  readonly id: string;
  readonly name: string;
  readonly pattern: readonly boolean[];
};

const bitPattern = (values: readonly number[]): readonly boolean[] => values.map((value) => value === 1);

export const PRESETS: readonly RhythmPreset[] = [
  { id: 'tresillo', name: 'Tresillo', pattern: bitPattern([1, 0, 0, 1, 0, 0, 1, 0]) },
  { id: 'son', name: 'Son', pattern: bitPattern([1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0]) },
  { id: 'shiko', name: 'Shiko', pattern: bitPattern([1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0]) },
  { id: 'soukous', name: 'Soukous', pattern: bitPattern([1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0]) },
  { id: 'rumba', name: 'Rumba', pattern: bitPattern([1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0]) },
  { id: 'bossa-nova', name: 'Bossa Nova', pattern: bitPattern([1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0]) },
  { id: 'gahu', name: 'Gahu', pattern: bitPattern([1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]) },
  { id: 'samba', name: 'Samba', pattern: bitPattern([1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]) },
  { id: 'fume-fume', name: 'Fume-fume', pattern: bitPattern([1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0]) },
  { id: 'bembe', name: 'Bembe', pattern: bitPattern([1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1]) },
  { id: 'steve-reich', name: 'Steve Reich', pattern: bitPattern([1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0]) },
  { id: 'basic-1', name: 'Basic 1', pattern: bitPattern([1, 0, 0, 0, 0, 0, 0, 0]) },
  { id: 'basic-2', name: 'Basic 2', pattern: bitPattern([1, 0, 0, 0, 1, 0, 0, 0]) },
  { id: 'basic-3', name: 'Basic 3', pattern: bitPattern([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]) },
  { id: 'basic-4', name: 'Basic 4', pattern: bitPattern([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]) },
];

export function getPresetById(id: string): RhythmPreset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}

export function isPresetActive(track: RhythmTrack, preset: RhythmPreset): boolean {
  return (
    track.steps.length === preset.pattern.length && preset.pattern.every((step, index) => track.steps[index] === step)
  );
}
