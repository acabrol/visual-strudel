import type { PianoRollModel } from '../core/model.ts';
import { GRID_STEP } from '../core/model.ts';
import { getPitchRange, noteNameToMidi, type PitchRow } from '../core/range.ts';

export type PianoRollDimensions = {
  readonly stepWidth?: number;
  readonly rowHeight?: number;
  readonly labelWidth?: number;
};

export type TimeColumnViewModel = {
  readonly step: number;
  readonly x: number;
  readonly label: string;
  readonly isBarBoundary: boolean;
};

export type NoteRectViewModel = {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly note: string;
  readonly start: number;
  readonly length: number;
  readonly selected: boolean;
  readonly color: string;
  readonly velocity: number;
};

export type PianoRollViewModel = {
  readonly rows: readonly PitchRow[];
  readonly columns: readonly TimeColumnViewModel[];
  readonly notes: readonly NoteRectViewModel[];
  readonly stepWidth: number;
  readonly rowHeight: number;
  readonly labelWidth: number;
  readonly width: number;
  readonly height: number;
  readonly totalSteps: number;
};

export function derivePianoRollViewModel(
  model: PianoRollModel,
  dimensions: PianoRollDimensions = {},
): PianoRollViewModel {
  const rows = getPitchRange(model.rangeBottom, model.rangeTop);
  const rowByMidi = new Map(rows.map((row) => [row.midi, row]));
  const stepWidth = (dimensions.stepWidth ?? 28) * model.zoomX;
  const rowHeight = (dimensions.rowHeight ?? 24) * model.zoomY;
  const labelWidth = dimensions.labelWidth ?? 48;
  const totalSteps = Math.round(model.length / GRID_STEP);
  const columns = Array.from({ length: totalSteps }, (_, index) => {
    const step = Number((index * GRID_STEP).toFixed(4));
    return {
      step,
      x: labelWidth + index * stepWidth,
      label: Number.isInteger(step) ? String(step + 1) : '',
      isBarBoundary: Number.isInteger(step) && step % 4 === 0,
    };
  });
  const notes = model.notes
    .map((note) => {
      const row = rowByMidi.get(noteNameToMidi(note.note));
      if (!row) {
        return undefined;
      }
      return {
        id: note.id,
        x: labelWidth + Math.round(note.start / GRID_STEP) * stepWidth,
        y: row.rowIndex * rowHeight,
        width: Math.max(stepWidth, Math.round(note.length / GRID_STEP) * stepWidth),
        height: rowHeight,
        note: note.note,
        start: note.start,
        length: note.length,
        selected: note.selected,
        color: note.color,
        velocity: note.velocity,
      };
    })
    .filter((note): note is NoteRectViewModel => Boolean(note));
  return {
    rows,
    columns,
    notes,
    stepWidth,
    rowHeight,
    labelWidth,
    totalSteps,
    width: labelWidth + totalSteps * stepWidth,
    height: rows.length * rowHeight,
  };
}
