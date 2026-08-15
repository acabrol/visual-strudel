import {
  PRESETS,
  createClockViewModel,
  createRhythmCycleModel,
  deriveRhythmCycleDashboard,
  generateStrudelCode,
  isPresetActive,
  update,
} from '@strudel/rhythm-cycle';
import cx from '@src/cx.mjs';
import { useMemo, useState } from 'react';

const targetOptions = {
  stack: 'stack',
  'selected-track': 'selected track',
  struct: 'struct',
};

const soundOptions = ['bd', 'sd', 'hh', 'cp', 'rim', 'oh', 'ch', 'lt', 'mt', 'ht'];

export function RhythmCycleTab({ context }) {
  const [model, setModel] = useState(() => createRhythmCycleModel());
  const [target, setTarget] = useState('stack');
  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0);
  const [pushMode, setPushMode] = useState('append');
  const dashboard = useMemo(() => deriveRhythmCycleDashboard(model), [model]);
  const clock = useMemo(() => createClockViewModel(model), [model]);
  const generated = useMemo(
    () => generateStrudelCode(model, target, { selectedTrackIndex }),
    [model, selectedTrackIndex, target],
  );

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
        <h2 className="font-bold text-base">rhythm-cycle</h2>
        <p className="text-xs opacity-70">
          Draw circular drum rhythms and push generated Strudel code into the active editor.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <NumberInput
          label="Tempo"
          value={dashboard.tempoMpm}
          min={1}
          max={99}
          onChange={(tempoMpm) => dispatch({ id: 'TempoChanged', tempoMpm })}
        />
        <Select label="Target" value={target} onChange={setTarget} options={targetOptions} />
        <Select
          label="Push mode"
          value={pushMode}
          onChange={setPushMode}
          options={{ replace: 'replace', append: 'append' }}
        />
      </div>

      <div className="overflow-hidden">
        <svg
          className="w-full max-h-[360px] min-h-[280px]"
          viewBox={clock.viewBox}
          role="img"
          aria-label="Rhythm cycle editor"
        >
          {clock.circles.map((circle) => (
            <g key={circle.track.id}>
              <circle
                cx="0"
                cy="0"
                r={circle.radius}
                fill="none"
                stroke={circle.track.color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              {circle.nodes.map((node) => (
                <circle
                  key={`${circle.track.id}-${node.stepIndex}`}
                  cx={node.x}
                  cy={node.y}
                  r={circle.innerRadius}
                  role="button"
                  tabIndex="0"
                  aria-label={`${circle.track.label} step ${node.stepIndex + 1}`}
                  onPointerDown={() =>
                    dispatch({ id: 'StepToggled', trackIndex: circle.track.trackIndex, stepIndex: node.stepIndex })
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      dispatch({ id: 'StepToggled', trackIndex: circle.track.trackIndex, stepIndex: node.stepIndex });
                    }
                  }}
                  className="cursor-pointer hover:opacity-70 outline-none"
                  fill={node.isActive ? node.trackColor : 'var(--lineHighlight)'}
                  stroke={node.isActive ? 'var(--foreground)' : node.trackColor}
                  strokeWidth={node.isActive ? 3 : 2}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          ))}
        </svg>
      </div>

      <div className="space-y-3">
        {dashboard.tracks.map((track) => (
          <div
            key={track.id}
            className={cx(
              'border border-muted p-3 space-y-3',
              selectedTrackIndex === track.trackIndex && 'bg-background',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                className="font-bold hover:opacity-70 flex items-center gap-2"
                onClick={() => setSelectedTrackIndex(track.trackIndex)}
                title="select track"
              >
                <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: track.color }} />
                <span>{track.label}</span>
              </button>
              <span className="text-xs opacity-70">
                {track.activeStepCount}/{track.subdivisions}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Select
                label="Sound"
                value={track.sound}
                onChange={(sound) => dispatch({ id: 'TrackSoundChanged', trackIndex: track.trackIndex, sound })}
                options={Object.fromEntries(soundOptions.map((sound) => [sound, sound]))}
              />
              <NumberInput
                label="Subdivisions"
                value={track.subdivisions}
                min={1}
                max={48}
                onChange={(subdivisions) =>
                  dispatch({ id: 'TrackSubdivisionsChanged', trackIndex: track.trackIndex, subdivisions })
                }
              />
              <div className="grid gap-1 text-xs">
                <span className="opacity-70">Rotation</span>
                <div className="flex gap-2">
                  <button
                    className="border border-muted px-3 py-1 hover:opacity-70"
                    onClick={() => dispatch({ id: 'TrackRotatedCounterclockwise', trackIndex: track.trackIndex })}
                  >
                    -
                  </button>
                  <button
                    className="border border-muted px-3 py-1 hover:opacity-70"
                    onClick={() => dispatch({ id: 'TrackRotatedClockwise', trackIndex: track.trackIndex })}
                  >
                    +
                  </button>
                  <button
                    className="border border-muted px-3 py-1 hover:opacity-70"
                    onClick={() => dispatch({ id: 'TrackReset', trackIndex: track.trackIndex })}
                  >
                    reset
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  className={cx(
                    'border border-muted px-2 py-1 text-xs hover:opacity-70',
                    isPresetActive(track, preset) && 'bg-lineHighlight font-bold',
                  )}
                  onClick={() => dispatch({ id: 'PresetToggled', trackIndex: track.trackIndex, presetId: preset.id })}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center gap-2">
          <h3 className="font-bold">{generated.title}</h3>
          <button
            className="border border-muted px-3 py-1 text-xs hover:opacity-70"
            onClick={() => dispatch({ id: 'AllReset' })}
          >
            reset all
          </button>
        </div>
        <p className="text-xs opacity-70">
          {generated.activeTrackCount > 0
            ? `${generated.activeTrackCount} active track${generated.activeTrackCount === 1 ? '' : 's'}.`
            : 'No active steps yet.'}
        </p>
        <textarea
          readOnly
          spellCheck={false}
          value={generated.code}
          className="w-full h-40 bg-background border border-muted p-2 font-mono text-xs"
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

function NumberInput({ label, value, min, max, onChange }) {
  return (
    <label className="grid gap-1 text-xs">
      <span className="opacity-70">{label}</span>
      <input
        className="bg-background border border-muted p-1"
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number.parseInt(event.target.value, 10))}
      />
    </label>
  );
}
