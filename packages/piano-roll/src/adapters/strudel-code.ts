import { GRID_STEP, type PianoRollModel, type PianoRollNote } from '../core/model.ts';

export type PianoRollCodeTarget = 'sequence' | 'stacked-notes' | 'selected-notes';

export type PianoRollGeneratedCode = {
  readonly target: PianoRollCodeTarget;
  readonly title: string;
  readonly code: string;
  readonly noteCount: number;
};

export function generateStrudelCode(
  model: PianoRollModel,
  target: PianoRollCodeTarget = 'sequence',
): PianoRollGeneratedCode {
  const notes = target === 'selected-notes' ? model.notes.filter((note) => note.selected) : model.notes;
  const noteCount = notes.length;
  const title =
    target === 'selected-notes'
      ? 'Selected Piano Notes'
      : target === 'stacked-notes'
        ? 'Piano Note Stack'
        : 'Piano Sequence';
  return {
    target,
    title,
    noteCount,
    code:
      target === 'stacked-notes'
        ? generateStackedNotesCode(model, notes)
        : generateSequenceCode({ ...model, notes }, target),
  };
}

export function groupNotesByStart(notes: readonly PianoRollNote[]): Map<number, PianoRollNote[]> {
  const groups = new Map<number, PianoRollNote[]>();
  for (const note of notes) {
    const start = quantizeStart(note.start);
    groups.set(start, [...(groups.get(start) ?? []), note]);
  }
  return groups;
}

export function generateSequenceCode(model: PianoRollModel, target: PianoRollCodeTarget = 'sequence'): string {
  if (model.notes.length === 0) {
    return withPlaybackRegistration(withSound('note("~")', model.sound));
  }
  const totalSteps = Math.max(1, Math.round(model.length / GRID_STEP));
  const groups = groupNotesByStart(model.notes);
  const tokens = Array.from({ length: totalSteps }, (_, index) => {
    const notes = groups.get(Number((index * GRID_STEP).toFixed(4))) ?? [];
    return notesToToken(notes);
  });
  return withPlaybackRegistration(withSound(`note("${tokens.join(' ')}")`, model.sound));
}

export function generateStackedNotesCode(model: PianoRollModel, notes: readonly PianoRollNote[] = model.notes): string {
  if (notes.length === 0) {
    return withPlaybackRegistration(withSound('note("~")', model.sound));
  }
  const lines = notes
    .slice()
    .sort(compareNotes)
    .map(
      (note) => `${withSound(`note("${escapeMiniToken(note.note)}")`, model.sound)}.late(${formatNumber(note.start)})`,
    );
  const code =
    lines.length === 1
      ? lines[0]
      : ['stack(', ...lines.map((line, index) => `  ${line}${index < lines.length - 1 ? ',' : ''}`), ')'].join('\n');
  return withPlaybackRegistration(code);
}

function notesToToken(notes: readonly PianoRollNote[]): string {
  if (notes.length === 0) {
    return '~';
  }
  const tokens = notes
    .slice()
    .sort(compareNotes)
    .map((note) => escapeMiniToken(note.note));
  return tokens.length === 1 ? tokens[0] : `[${tokens.join(',')}]`;
}

function compareNotes(a: PianoRollNote, b: PianoRollNote): number {
  return a.start - b.start || a.note.localeCompare(b.note) || a.id - b.id;
}

function quantizeStart(value: number): number {
  return Number((Math.round(value / GRID_STEP) * GRID_STEP).toFixed(4));
}

function formatNumber(value: number): string {
  return Number(value.toFixed(4)).toString();
}

function escapeMiniToken(token: string): string {
  return token.replaceAll('\\', '\\\\').replaceAll('"', '\\"').trim() || '~';
}

function escapeStrudelString(value: string): string {
  return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"').trim() || 'piano';
}

function withSound(patternCode: string, sound: string): string {
  const escapedSound = escapeStrudelString(sound);
  return escapedSound === 'piano' ? `${patternCode}.piano()` : `${patternCode}.s("${escapedSound}").clip(1)`;
}

function withPlaybackRegistration(patternCode: string): string {
  return `$: ${patternCode}`;
}
