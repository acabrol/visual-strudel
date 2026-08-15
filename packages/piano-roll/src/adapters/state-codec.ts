import { createPianoRollModel, type PianoRollModel, type PianoRollModelInput } from '../core/model.ts';

export type PianoRollDecodeResult =
  | { readonly ok: true; readonly model: PianoRollModel }
  | { readonly ok: false; readonly error: string };

export function encodePianoRollState(model: PianoRollModel): string {
  return JSON.stringify({
    notes: model.notes,
    length: model.length,
    rangeBottom: model.rangeBottom,
    rangeTop: model.rangeTop,
    sound: model.sound,
  });
}

export function decodePianoRollState(encoded: string): PianoRollDecodeResult {
  try {
    const value = JSON.parse(encoded) as PianoRollModelInput;
    if (!value || typeof value !== 'object' || !Array.isArray(value.notes)) {
      return { ok: false, error: 'Invalid piano-roll state' };
    }
    return { ok: true, model: createPianoRollModel(value) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Invalid piano-roll state' };
  }
}
