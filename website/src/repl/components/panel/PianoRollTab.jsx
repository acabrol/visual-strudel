import {
  addNote,
  CHORD_INTERVALS,
  createPianoRollModel,
  derivePianoRollViewModel,
  generateStrudelCode,
  noteNameToMidi,
  update,
} from '@strudel/piano-roll';
import cx from '@src/cx.mjs';
import { useMemo, useState } from 'react';

const pitchOptions = [
  'C2',
  'C#2',
  'D2',
  'D#2',
  'E2',
  'F2',
  'F#2',
  'G2',
  'G#2',
  'A2',
  'A#2',
  'B2',
  'C3',
  'C#3',
  'D3',
  'D#3',
  'E3',
  'F3',
  'F#3',
  'G3',
  'G#3',
  'A3',
  'A#3',
  'B3',
  'C4',
];

const soundOptions = ['sawtooth', 'sine', 'triangle', 'square', 'piano'];

const targetOptions = {
  sequence: 'sequence',
  'selected-notes': 'selected',
  'stacked-notes': 'stacked',
};

const chordOptions = Object.fromEntries(Object.keys(CHORD_INTERVALS).map((quality) => [quality, quality]));

export function PianoRollTab({ context }) {
  const [model, setModel] = useState(() => createPianoRollModel());
  const [target, setTarget] = useState('sequence');
  const [pushMode, setPushMode] = useState('append');
  const [noteLength, setNoteLength] = useState(1);
  const [chordQuality, setChordQuality] = useState('major');
  const view = useMemo(
    () => derivePianoRollViewModel(model, { stepWidth: 26, rowHeight: 22, labelWidth: 48 }),
    [model],
  );
  const generated = useMemo(() => generateStrudelCode(model, target), [model, target]);
  const selectedNote = model.notes.find((note) => note.selected);

  const dispatch = (message) => setModel((current) => update(current, message));
  const setRangeBottom = (rangeBottom) => {
    if (noteNameToMidi(rangeBottom) <= noteNameToMidi(model.rangeTop)) {
      dispatch({ id: 'RangeChanged', rangeBottom, rangeTop: model.rangeTop });
    }
  };
  const setRangeTop = (rangeTop) => {
    if (noteNameToMidi(model.rangeBottom) <= noteNameToMidi(rangeTop)) {
      dispatch({ id: 'RangeChanged', rangeBottom: model.rangeBottom, rangeTop });
    }
  };
  const pushCode = ({ evaluate = false } = {}) => {
    const editor = context.editorRef.current;
    if (!editor) return;
    const current = editor.code ?? '';
    const next = pushMode === 'append' && current.trim() ? `${current.trimEnd()}\n\n${generated.code}` : generated.code;
    editor.setCode(next);
    if (evaluate) {
      void editor.evaluate?.();
    }
  };

  return (
    <div className="p-4 text-foreground space-y-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-base">piano</h2>
        <span className="text-xs opacity-70">{model.notes.length} notes</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Select
          label="Sound"
          value={model.sound}
          onChange={(sound) => dispatch({ id: 'SoundChanged', sound })}
          options={Object.fromEntries(soundOptions.map((sound) => [sound, sound]))}
        />
        <NumberInput
          label="Length"
          value={model.length}
          min={1}
          max={64}
          onChange={(length) => dispatch({ id: 'LengthChanged', length })}
        />
        <Select
          label="Bottom"
          value={model.rangeBottom}
          onChange={setRangeBottom}
          options={Object.fromEntries(pitchOptions.map((note) => [note, note]))}
        />
        <Select
          label="Top"
          value={model.rangeTop}
          onChange={setRangeTop}
          options={Object.fromEntries(pitchOptions.map((note) => [note, note]))}
        />
        <NumberInput label="Note length" value={noteLength} min={0.5} max={8} step={0.5} onChange={setNoteLength} />
        <NumberInput
          label="Zoom X"
          value={model.zoomX}
          min={0.5}
          max={4}
          step={0.5}
          onChange={(zoomX) => dispatch({ id: 'ZoomChanged', zoomX, zoomY: model.zoomY })}
        />
        <NumberInput
          label="Zoom Y"
          value={model.zoomY}
          min={0.5}
          max={4}
          step={0.5}
          onChange={(zoomY) => dispatch({ id: 'ZoomChanged', zoomX: model.zoomX, zoomY })}
        />
        <Select label="Target" value={target} onChange={setTarget} options={targetOptions} />
      </div>

      {selectedNote && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 border border-muted p-3">
          <Select
            label="Selected note"
            value={selectedNote.note}
            onChange={(note) => dispatch({ id: 'NoteUpdated', noteId: selectedNote.id, patch: { note } })}
            options={Object.fromEntries(view.rows.map((row) => [row.note, row.note]))}
          />
          <NumberInput
            label="Start"
            value={selectedNote.start}
            min={0}
            max={model.length - 0.5}
            step={0.5}
            onChange={(start) => dispatch({ id: 'NoteUpdated', noteId: selectedNote.id, patch: { start } })}
          />
          <NumberInput
            label="Duration"
            value={selectedNote.length}
            min={0.5}
            max={model.length}
            step={0.5}
            onChange={(length) => dispatch({ id: 'NoteUpdated', noteId: selectedNote.id, patch: { length } })}
          />
          <NumberInput
            label="Velocity"
            value={selectedNote.velocity}
            min={0}
            max={127}
            onChange={(velocity) => dispatch({ id: 'NoteUpdated', noteId: selectedNote.id, patch: { velocity } })}
          />
          <Select label="Chord" value={chordQuality} onChange={setChordQuality} options={chordOptions} />
          <label className="grid gap-1 text-xs">
            <span className="opacity-70">Add</span>
            <button
              className="border border-muted px-3 py-1 bg-background font-bold hover:opacity-70"
              onClick={() =>
                dispatch({
                  id: 'ChordAdded',
                  note: selectedNote.note,
                  start: selectedNote.start,
                  length: selectedNote.length,
                  quality: chordQuality,
                })
              }
            >
              chord
            </button>
          </label>
        </div>
      )}

      <div
        className="overflow-auto border border-muted bg-background outline-none"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault();
            dispatch({ id: 'SelectedNotesDeleted' });
          }
        }}
      >
        <div className="relative" style={{ width: view.width, height: view.height }}>
          {view.rows.map((row) => (
            <div
              key={row.note}
              className={cx(
                'absolute left-0 border-r border-b border-muted text-xs px-1 flex items-center justify-end',
                row.isAccidental ? 'bg-lineHighlight' : 'bg-background',
              )}
              style={{ top: row.rowIndex * view.rowHeight, width: view.labelWidth, height: view.rowHeight }}
            >
              {row.note}
            </div>
          ))}
          {view.rows.flatMap((row) =>
            view.columns.map((column) => (
              <button
                key={`${row.note}-${column.step}`}
                className={cx(
                  'absolute border-r border-b border-muted hover:bg-lineHighlight',
                  row.isAccidental ? 'bg-lineHighlight/60' : 'bg-background',
                  column.isBarBoundary && 'border-l border-l-foreground/40',
                )}
                style={{
                  left: column.x,
                  top: row.rowIndex * view.rowHeight,
                  width: view.stepWidth,
                  height: view.rowHeight,
                }}
                title={`${row.note} ${column.step}`}
                onClick={() =>
                  setModel((current) => addNote(current, { note: row.note, start: column.step, length: noteLength }))
                }
              />
            )),
          )}
          {view.notes.map((note) => (
            <button
              key={note.id}
              className={cx(
                'absolute text-[11px] border truncate px-1 text-left hover:brightness-110',
                note.selected ? 'border-foreground ring-1 ring-foreground' : 'border-background',
              )}
              style={{
                left: note.x + 1,
                top: note.y + 2,
                width: Math.max(1, note.width - 2),
                height: Math.max(1, note.height - 4),
                backgroundColor: note.color,
                color: 'white',
              }}
              title={`${note.note} start ${note.start} length ${note.length}`}
              onClick={(event) => {
                event.stopPropagation();
                dispatch({ id: 'NoteSelected', noteId: note.id, mode: event.shiftKey ? 'toggle' : 'single' });
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                event.stopPropagation();
                dispatch({ id: 'NoteDeleted', noteId: note.id });
              }}
            >
              {note.note}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Select
            label="Push mode"
            value={pushMode}
            onChange={setPushMode}
            options={{ append: 'append', replace: 'replace' }}
          />
          <div className="flex flex-wrap items-end gap-2">
            <button
              className="border border-muted px-3 py-1 hover:opacity-70"
              onClick={() => dispatch({ id: 'DemoLoaded' })}
            >
              demo
            </button>
            <button
              className="border border-muted px-3 py-1 hover:opacity-70"
              onClick={() => dispatch({ id: 'SelectedNotesDeleted' })}
            >
              delete
            </button>
            <button
              className="border border-muted px-3 py-1 hover:opacity-70"
              onClick={() => dispatch({ id: 'NotesCleared' })}
            >
              clear
            </button>
          </div>
        </div>
        <div className="flex justify-between items-center gap-2">
          <h3 className="font-bold">{generated.title}</h3>
          <span className="text-xs opacity-70">{generated.noteCount} generated</span>
        </div>
        <textarea
          readOnly
          spellCheck={false}
          value={generated.code}
          className="w-full h-36 bg-background border border-muted p-2 font-mono text-xs"
        />
        <div className="flex gap-2">
          <button
            className="border border-muted px-3 py-1 hover:opacity-70"
            onClick={() => navigator.clipboard?.writeText(generated.code)}
          >
            copy
          </button>
          <button className="border border-muted px-3 py-1 bg-background font-bold hover:opacity-70" onClick={pushCode}>
            push code
          </button>
          <button
            className="border border-muted px-3 py-1 bg-background font-bold hover:opacity-70"
            onClick={() => pushCode({ evaluate: true })}
          >
            play code
          </button>
        </div>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="grid gap-1 text-xs">
      <span className="opacity-70">{label}</span>
      <select
        className="bg-background border border-muted p-1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function NumberInput({ label, value, min, max, step = 1, onChange }) {
  return (
    <label className="grid gap-1 text-xs">
      <span className="opacity-70">{label}</span>
      <input
        className="bg-background border border-muted p-1"
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number.parseFloat(event.target.value))}
      />
    </label>
  );
}
