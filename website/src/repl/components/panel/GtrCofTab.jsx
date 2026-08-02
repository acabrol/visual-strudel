import {
  createCircleViewModel,
  createFretboardViewModel,
  createGtrCofModel,
  createNoteSpec,
  deriveGuitarDashboard,
  generateStrudelCode,
  getScaleFamily,
  NATURALS,
  SCALE_FAMILIES,
  STRUDEL_SOUND_OPTIONS,
  TUNINGS,
  update,
} from '@strudel/gtr-cof';
import cx from '@src/cx.mjs';
import { useMemo, useState } from 'react';

const targetOptions = {
  dashboard: 'dashboard',
  scale: 'scale',
  'selected-chord': 'selected chord',
  'toggled-notes': 'toggled notes',
};

const labelOptions = {
  NoteName: 'notes',
  Interval: 'intervals',
  None: 'none',
};

export function GtrCofTab({ context }) {
  const [model, setModel] = useState(() => createGtrCofModel());
  const [target, setTarget] = useState('dashboard');
  const [pushMode, setPushMode] = useState('replace');
  const dashboard = useMemo(() => deriveGuitarDashboard(model), [model]);
  const generated = useMemo(() => generateStrudelCode(dashboard, target), [dashboard, target]);
  const circle = useMemo(() => createCircleViewModel(dashboard, 'fifths'), [dashboard]);
  const fretboard = useMemo(() => createFretboardViewModel(dashboard, 13), [dashboard]);

  const dispatch = (message) => setModel((current) => update(current, message));
  const pushCode = () => {
    const editor = context.editorRef.current;
    if (!editor) return;
    const current = editor.code ?? '';
    const next = pushMode === 'append' && current.trim() ? `${current.trimEnd()}\n\n${generated.code}` : generated.code;
    editor.setCode(next);
  };

  return (
    <div className="p-4 text-foreground space-y-4 text-sm">
      <div>
        <h2 className="font-bold text-base">gtr-cof</h2>
        <p className="text-xs opacity-70">
          Build guitar theory shapes and push generated Strudel code into the active editor.
        </p>
      </div>

      <details className="border border-muted p-2">
        <summary className="cursor-pointer font-bold">usage and colors</summary>
        <div className="mt-2 space-y-2 text-xs opacity-80">
          <p>Choose a tonic, scale, mode, tuning, and Strudel sound. Select circle chords or fretboard notes, then generate scale, chord, toggled-note, or dashboard code.</p>
          <p>Ringed notes are tonics, bright cells are notes in the current scale, dim cells are outside the scale, and bold cells are selected or toggled.</p>
        </div>
      </details>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Select
          label="Tonic"
          value={`${dashboard.state.tonicNaturalChromaticIndex}:${dashboard.state.tonicChromaticIndex}`}
          onChange={(value) => {
            const [naturalIndex, chromaticIndex] = value.split(':').map((item) => Number.parseInt(item, 10));
            dispatch({ id: 'TonicChanged', noteSpec: createNoteSpec(naturalIndex, chromaticIndex) });
          }}
          options={Object.fromEntries(NATURALS.map((natural) => [`${natural.chromaticIndex}:${natural.chromaticIndex}`, natural.name]))}
        />
        <Select
          label="Scale"
          value={String(dashboard.state.scaleFamilyIndex)}
          onChange={(value) => dispatch({ id: 'ScaleFamilyChange', scaleFamily: getScaleFamily(Number.parseInt(value, 10)) })}
          options={Object.fromEntries(SCALE_FAMILIES.map((family) => [String(family.index), family.name]))}
        />
        <Select
          label="Mode"
          value={String(dashboard.state.modeIndex)}
          onChange={(value) => {
            const mode = dashboard.scaleFamily.modes.find((candidate) => candidate.index === Number.parseInt(value, 10));
            if (mode) dispatch({ id: 'ModeChanged', mode });
          }}
          options={Object.fromEntries(dashboard.scaleFamily.modes.map((mode) => [String(mode.index), mode.name]))}
        />
        <Select
          label="Tuning"
          value={String(dashboard.state.tuningIndex)}
          onChange={(value) => dispatch({ id: 'TuningChanged', index: Number.parseInt(value, 10) })}
          options={Object.fromEntries(TUNINGS.map((tuning) => [String(tuning.index), `${tuning.tuning} - ${tuning.description}`]))}
        />
        <Select
          label="Strudel sound"
          value={dashboard.state.strudelSound}
          onChange={(value) => dispatch({ id: 'StrudelSoundChanged', sound: value })}
          options={Object.fromEntries(STRUDEL_SOUND_OPTIONS.map((sound) => [sound.value, sound.label]))}
        />
        <Select
          label="Labels"
          value={dashboard.state.fretboardLabelType}
          onChange={(value) => dispatch({ id: 'FretboardLabelChange', labelType: value })}
          options={labelOptions}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Checkbox
          label="left handed"
          checked={dashboard.state.isLeftHanded}
          onChange={(checked) => dispatch({ id: 'LeftHandedFretboard', isLeftHanded: checked })}
        />
        <Checkbox
          label="flip nut"
          checked={dashboard.state.isNutFlipped}
          onChange={(checked) => dispatch({ id: 'FlipNut', isNutFlipped: checked })}
        />
      </div>

      <div className="space-y-2">
        <h3 className="font-bold">Circle of fifths</h3>
        <div className="grid grid-cols-3 gap-1">
          {circle.segments.map((segment) => (
            <button
              key={segment.index}
              onClick={() => dispatch({ id: 'ChordChanged', chordIndex: segment.index })}
              className={cx(
                'border border-muted p-2 text-left hover:opacity-70',
                segment.isTonic && 'ring-1 ring-foreground',
                segment.isScaleNote ? 'bg-background' : 'bg-lineHighlight',
                segment.isToggled && 'font-bold',
              )}
              title={`${segment.noteLabel} ${segment.intervalLabel} ${segment.chordLabel}`.trim()}
            >
              <span className="block">{segment.noteLabel}</span>
              <span className="block text-xs opacity-70">
                {segment.intervalLabel} {segment.chordLabel}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 overflow-x-auto">
        <h3 className="font-bold">{fretboard.title}</h3>
        <div className="min-w-[520px] space-y-1">
          {fretboard.strings.map((string) => (
            <div key={string.stringIndex} className="grid gap-1" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
              {string.notes.map((note) => (
                <button
                  key={`${string.stringIndex}-${note.fret}`}
                  onClick={() => dispatch({ id: 'Toggle', index: note.chromaticIndex, midiNote: note.midiNote })}
                  className={cx(
                    'border border-muted min-h-8 px-1 text-xs hover:opacity-70',
                    note.isTonic && 'ring-1 ring-foreground',
                    note.isScaleNote ? 'bg-background' : 'bg-lineHighlight',
                    note.isToggled && 'font-bold',
                  )}
                  title={`fret ${note.fret}`}
                >
                  {note.label || '\u00a0'}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Select label="Target" value={target} onChange={setTarget} options={targetOptions} />
          <Select label="Push mode" value={pushMode} onChange={setPushMode} options={{ replace: 'replace', append: 'append' }} />
        </div>
        <p className="text-xs opacity-70">
          {generated.mapping.status === 'exact'
            ? `Exact mapping to ${generated.mapping.scaleExpression}; sound ${generated.sound}.`
            : `Approximate mapping to ${generated.mapping.scaleExpression}; sound ${generated.sound}. ${generated.mapping.note ?? ''}`}
        </p>
        <textarea
          readOnly
          spellCheck={false}
          value={generated.code}
          className="w-full h-40 bg-background border border-muted p-2 font-mono text-xs"
        />
        <div className="flex gap-2">
          <button className="border border-muted px-3 py-1 hover:opacity-70" onClick={() => navigator.clipboard?.writeText(generated.code)}>
            copy
          </button>
          <button className="border border-muted px-3 py-1 bg-background font-bold hover:opacity-70" onClick={pushCode}>
            push code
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
      <select className="bg-background border border-muted p-1" value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex gap-2 items-center text-xs">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
