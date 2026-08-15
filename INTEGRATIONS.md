# Visual Integrations

This document describes the visual composition integrations added to this visual-strudel fork:

- `gtr`, backed by `@strudel/gtr-cof`
- `rythm`, backed by `@strudel/rhythm-cycle`
- `piano`, backed by `@strudel/piano-roll`

All three integrations follow the same architecture:

1. Reusable music/domain logic lives in a pure workspace package under `packages/*`.
2. The website imports that package through `workspace:*` from `website/package.json`.
3. A React panel tab renders the UI under `website/src/repl/components/panel`.
4. `website/src/repl/components/panel/Panel.jsx` registers the tab and routes the content.
5. Generated Strudel code is previewed in the tab.
6. `copy` writes the generated code to the clipboard.
7. `push code` writes generated code into the main CodeMirror editor through `context.editorRef.current.setCode(...)`.
8. Integrations do not own Strudel scheduling or audio output. Playback stays under the main visual-strudel REPL.

The goal is to add visual composition tools without embedding the original applications wholesale or duplicating Strudel's audio lifecycle.

## Package Boundary

Integrated packages should stay framework-independent:

- no React imports
- no Vue/Nuxt imports
- no Astro imports
- no website imports
- no direct WebAudio or Tone.js transport ownership
- no direct CodeMirror/editor access

The packages expose model creation, pure update operations, renderer-independent view models, state codecs, and Strudel code generators. The website tabs own React state and editor actions.

Typical package layout:

```text
packages/<integration>/
  index.mjs
  package.json
  vite.config.js
  src/
    core/
    app/
    view-models/
    adapters/
    index.ts
  test/
```

## Website Wiring

Each integration is added to:

```text
website/package.json
website/src/repl/components/panel/Panel.jsx
website/src/repl/components/panel/<Integration>Tab.jsx
```

`Panel.jsx` owns:

- package tab imports
- `tabNames`
- `PanelContent` routing
- short tab labels

The current visible tab labels are intentionally compact:

- `gtr`
- `rythm`
- `piano`

This avoids the two-line wrapping that happened with longer labels in the narrow panel menu.

## Editor Contract

Panel tabs use the editor exposed by the REPL context:

```js
const editor = context.editorRef.current;
const current = editor.code ?? '';
editor.setCode(nextCode);
```

Append mode uses:

```js
current.trim() ? `${current.trimEnd()}\n\n${generated.code}` : generated.code;
```

The `rythm` and `piano` panels default to append mode. `gtr` keeps replace mode as its initial default because that was its original integration behavior.

The `piano` panel also provides `play code`, which pushes the generated code and immediately calls `editor.evaluate?.()`. This exists because piano-roll work is often iterative and users expect a direct audition path.

## Generated Code

Generated code should be ordinary Strudel source that users can edit after pushing it into the main editor.

Use `$:` when the generated pattern should reliably register as an active REPL pattern:

```js
$: note("C3 ~ E3 ~").s("sawtooth").clip(1)
```

This matters when global transformations or multiple labeled patterns are present. Bare expressions can be less predictable in those workflows.

## gtr

Source projects:

- Original dashboard: <https://github.com/mikehadlow/gtr-cof>
- Strudel-oriented rewrite: <https://github.com/acabrol/gtr-cof-strudel>

Integrated files:

```text
packages/gtr-cof
website/src/repl/components/panel/GtrCofTab.jsx
```

Package name:

```text
@strudel/gtr-cof
```

Purpose:

- guitar circle-of-fifths dashboard
- scale/mode selection
- tuning-aware fretboard view
- selected chord generation
- toggled fretboard note generation
- Strudel sound selection

Important package modules:

- `src/core/*`: music theory, note/chord/scale/tuning state
- `src/app/*`: model and update messages
- `src/view-models/dashboard.ts`: circle and fretboard view data
- `src/adapters/strudel-code.ts`: Strudel code generation
- `src/adapters/state-codec.ts`: serializable state

Generated-code targets:

- `dashboard`: combined `stack(...)` pattern
- `scale`: current scale pattern
- `selected-chord`: selected circle chord
- `toggled-notes`: toggled fretboard notes

Example output:

```js
note("0 1 2 3 4 5 6").scale("C:major").s("gm_acoustic_guitar_steel")
```

Notes:

- The package is a TypeScript rewrite, not a direct UI port.
- The React tab renders visual-strudel-native controls.
- The package does not play audio directly.

Validation:

```bash
pnpm --filter @strudel/gtr-cof test
pnpm --filter @strudel/gtr-cof build
```

## rythm

Source project:

- <https://gitlab.com/mathemusique/rhythm-circle>

Integrated files:

```text
packages/rhythm-cycle
website/src/repl/components/panel/RhythmCycleTab.jsx
```

Package name:

```text
@strudel/rhythm-cycle
```

Purpose:

- circular rhythm editing
- multi-track drum pattern generation
- track sound/subdivision editing
- preset loading
- track rotation and reset

Important package modules:

- `src/core/model.ts`: rhythm model and default tracks
- `src/core/presets.ts`: rhythm presets
- `src/core/operations.ts`: immutable editing operations
- `src/core/geometry.ts`: circular node geometry
- `src/app/update.ts`: reducer-style updates
- `src/view-models/dashboard.ts`: track and SVG clock view models
- `src/adapters/strudel-code.ts`: Strudel code generation
- `src/adapters/state-codec.ts`: serializable state

Generated-code targets:

- `stack`: active tracks as `stack(...)`
- `selected-track`: one track
- `struct`: `s("sound").struct("x ~ ...")`

Example output:

```js
setcps(30 / 60)

stack(
  s("sd ~ ~ sd ~ ~ sd ~"),
  s("bd ~ ~ ~ bd ~ ~ ~"),
  s("hh ~ ~ ~ hh ~ ~ ~ hh ~ ~ ~ hh ~ ~ ~")
)
```

Notes:

- The original app is Vue 2 and uses TinySynth/JZZ playback. The integration does not port that playback stack.
- Visual-strudel owns audio, scheduler, and transport.
- The package keeps circular geometry and rhythm operations pure and tested.

Validation:

```bash
pnpm --filter @strudel/rhythm-cycle test
pnpm --filter @strudel/rhythm-cycle build
```

## piano

Source projects:

- Demo app: <https://github.com/howardah/vue-piano-roll-demo>
- Vue component: <https://github.com/howardah/vue-piano-roll>

Integrated files:

```text
packages/piano-roll
website/src/repl/components/panel/PianoRollTab.jsx
```

Package name:

```text
@strudel/piano-roll
```

Purpose:

- editable piano-roll grid
- note add/select/delete/update
- right-click note deletion
- chord insertion from a selected root note
- range, length, zoom, velocity, and sound controls
- Strudel sequence generation

Important package modules:

- `src/core/model.ts`: piano-roll model, defaults, normalization
- `src/core/demo-data.ts`: adapted demo note data
- `src/core/range.ts`: note-name/MIDI/range helpers
- `src/core/operations.ts`: immutable note and chord operations
- `src/app/update.ts`: reducer-style updates
- `src/view-models/piano-roll.ts`: grid rows, columns, note rectangles
- `src/adapters/strudel-code.ts`: Strudel code generation
- `src/adapters/state-codec.ts`: serializable state

Generated-code targets:

- `sequence`: quantized grid sequence
- `selected-notes`: sequence using only selected notes
- `stacked-notes`: per-note stacked pattern using `.late(...)`

Example output:

```js
$: note("[C3,E3,G3] ~ D3 ~").s("sawtooth").clip(1)
```

For `sound: "piano"`, generation uses the website's local piano helper:

```js
$: note("C3 ~ E3 ~").piano()
```

Notes:

- The original demo is Nuxt/Vue with Tone.js playback. The integration does not embed Nuxt, Vue, or Tone.js.
- The default sound is `sawtooth`, a built-in synth, so first playback does not depend on sample loading.
- The `play code` button pushes and evaluates generated code in one action.
- Empty piano-roll state intentionally generates silence.

Validation:

```bash
pnpm --filter @strudel/piano-roll test
pnpm --filter @strudel/piano-roll build
```

## Full Validation

After changing any integration, run the focused package checks and the website build:

```bash
pnpm --filter @strudel/gtr-cof test
pnpm --filter @strudel/rhythm-cycle test
pnpm --filter @strudel/piano-roll test
pnpm --filter @strudel/website build
```

For UI-only changes, at minimum run:

```bash
pnpm --filter @strudel/website build
```

When testing locally, clear stale Vite optimized dependencies if the browser reports `504 (Outdated Optimize Dep)`:

```bash
rm -rf website/node_modules/.vite
pnpm --dir website dev --host 0.0.0.0
```

## Retired Documents

The earlier temporary integration study/TODO documents have been consolidated into this file and removed:

- `gtr-cof_integration.md`
- `rythm-cycle_integration/`
- `vue-piano_integration/`
