import { createRhythmCycleModel, type RhythmCycleModel } from '../core/model.ts';

export type RhythmCycleDecodeResult =
  | { readonly ok: true; readonly model: RhythmCycleModel }
  | { readonly ok: false; readonly error: string };

export function encodeRhythmCycleState(model: RhythmCycleModel): string {
  const rhythms = model.tracks.map((track) => track.steps.map((step) => (step ? '1' : '0')).join('')).join('|');
  const subdivisions = model.tracks.map((track) => track.subdivisions).join(',');
  const sounds = model.tracks.map((track) => encodeURIComponent(track.sound)).join(',');
  return `rhythms=${rhythms}&subdivisions=${subdivisions}&tempo=${model.tempoMpm}&sounds=${sounds}`;
}

export function decodeRhythmCycleState(encoded: string): RhythmCycleDecodeResult {
  const params = new URLSearchParams(encoded.startsWith('?') ? encoded.slice(1) : encoded);
  const rhythmsParam = params.get('rhythms');
  const subdivisionsParam = params.get('subdivisions');
  const tempoParam = params.get('tempo');
  const soundsParam = params.get('sounds');

  if (!rhythmsParam || !subdivisionsParam) {
    return { ok: false, error: 'Missing rhythms or subdivisions data.' };
  }

  const rhythmStrings = rhythmsParam.split('|');
  const subdivisions = subdivisionsParam.split(',').map((value) => Number.parseInt(value, 10));
  const sounds = soundsParam?.split(',').map((value) => decodeURIComponent(value));

  if (rhythmStrings.length !== subdivisions.length || rhythmStrings.some((rhythm) => !/^[01]*$/.test(rhythm))) {
    return { ok: false, error: 'Invalid rhythm data.' };
  }
  if (subdivisions.some((value) => !Number.isFinite(value))) {
    return { ok: false, error: 'Invalid subdivision data.' };
  }

  const defaults = createRhythmCycleModel();
  return {
    ok: true,
    model: createRhythmCycleModel({
      tempoMpm: tempoParam ? Number.parseInt(tempoParam, 10) : defaults.tempoMpm,
      tracks: rhythmStrings.map((rhythm, index) => ({
        ...defaults.tracks[index],
        sound: sounds?.[index] || defaults.tracks[index]?.sound,
        subdivisions: subdivisions[index],
        steps: rhythm.split('').map((step) => step === '1'),
      })),
    }),
  };
}
