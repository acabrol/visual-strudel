export type PianoRollNote = {
  readonly id: number;
  readonly start: number;
  readonly length: number;
  readonly note: string;
  readonly velocity: number;
  readonly color: string;
  readonly selected: boolean;
};

export type PianoRollModel = {
  readonly notes: readonly PianoRollNote[];
  readonly length: number;
  readonly rangeBottom: string;
  readonly rangeTop: string;
  readonly zoomX: number;
  readonly zoomY: number;
  readonly sound: string;
  readonly nextId: number;
};

export type PianoRollNoteInput = Partial<PianoRollNote> & Pick<PianoRollNote, 'note'>;

export type PianoRollModelInput = Partial<Omit<PianoRollModel, 'notes'>> & {
  readonly notes?: readonly Partial<PianoRollNote>[];
};

export const DEFAULT_LENGTH = 16;
export const DEFAULT_RANGE_BOTTOM = 'F#2';
export const DEFAULT_RANGE_TOP = 'D#3';
export const DEFAULT_ZOOM_X = 1;
export const DEFAULT_ZOOM_Y = 1;
export const DEFAULT_SOUND = 'sawtooth';
export const DEFAULT_NOTE_COLOR = '#f43f5f';
export const DEFAULT_VELOCITY = 100;
export const MIN_LENGTH = 1;
export const MAX_LENGTH = 128;
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 4;
export const GRID_STEP = 0.5;

export function createPianoRollModel(input: PianoRollModelInput = {}): PianoRollModel {
  const length = clampLength(input.length ?? DEFAULT_LENGTH);
  const notes = (input.notes ?? []).map((note, index) => normalizeNote(note, index, length));
  const maxId = notes.reduce((value, note) => Math.max(value, note.id), -1);
  return {
    notes,
    length,
    rangeBottom: sanitizeNoteName(input.rangeBottom, DEFAULT_RANGE_BOTTOM),
    rangeTop: sanitizeNoteName(input.rangeTop, DEFAULT_RANGE_TOP),
    zoomX: clampZoom(input.zoomX ?? DEFAULT_ZOOM_X),
    zoomY: clampZoom(input.zoomY ?? DEFAULT_ZOOM_Y),
    sound: sanitizeSound(input.sound ?? DEFAULT_SOUND),
    nextId: Math.max(input.nextId ?? 0, maxId + 1),
  };
}

export function normalizeNote(
  input: Partial<PianoRollNote>,
  fallbackId: number,
  modelLength = DEFAULT_LENGTH,
): PianoRollNote {
  const start = clampStep(input.start ?? 0, 0, Math.max(0, modelLength - GRID_STEP));
  return {
    id: toSafeInteger(input.id, fallbackId),
    start,
    length: clampStep(input.length ?? 1, GRID_STEP, Math.max(GRID_STEP, modelLength - start)),
    note: sanitizeNoteName(input.note, 'C3'),
    velocity: clampInteger(input.velocity ?? DEFAULT_VELOCITY, 0, 127),
    color: sanitizeColor(input.color ?? DEFAULT_NOTE_COLOR),
    selected: Boolean(input.selected),
  };
}

export function clampLength(value: number): number {
  return clampInteger(value, MIN_LENGTH, MAX_LENGTH);
}

export function clampZoom(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_ZOOM_X;
  }
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value)));
}

export function clampStep(value: number, min = 0, max = MAX_LENGTH): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  const quantized = Math.round(Number(value) / GRID_STEP) * GRID_STEP;
  return Math.min(max, Math.max(min, Number(quantized.toFixed(4))));
}

export function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

export function sanitizeSound(value: string): string {
  return String(value ?? '').trim() || DEFAULT_SOUND;
}

export function sanitizeNoteName(value: string | undefined, fallback: string): string {
  const note = String(value ?? '').trim();
  return note || fallback;
}

function sanitizeColor(value: string): string {
  const color = String(value ?? '').trim();
  return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(color) ? color : DEFAULT_NOTE_COLOR;
}

function toSafeInteger(value: number | undefined, fallback: number): number {
  return Number.isSafeInteger(value) && value >= 0 ? value : fallback;
}
