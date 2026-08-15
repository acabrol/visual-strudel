# Rhythm-Circle Integration Study

This document studies how to integrate `rhythm-circle` into `visual-strudel` as a Strudel code-generation panel. The requested folder name is `rythm-cycle_integration`; inside the document, the source project is called `rhythm-circle` and the proposed integrated package is called `rhythm-cycle`.

Reference projects:

- Source app: `/home/kalden/projects/rhythm-circle`
- Target app: `/home/kalden/projects/visual-strudel`
- Existing integration reference: `/home/kalden/projects/visual-strudel/gtr-cof_integration.md`
- Existing implemented package/tab reference: `packages/gtr-cof` and `website/src/repl/components/panel/GtrCofTab.jsx`

## Summary Recommendation

Integrate `rhythm-circle` the same way `gtr-cof` is integrated:

1. Create a workspace package at `packages/rhythm-cycle` named `@strudel/rhythm-cycle`.
2. Extract rhythm state, preset data, circular geometry, rotation operations, URL/state codecs, optional MIDI export data, and Strudel code generation into pure modules.
3. Add a React panel tab at `website/src/repl/components/panel/RhythmCycleTab.jsx`.
4. Generate Strudel drum code from the visual rhythm circles and push it into the active editor through `context.editorRef.current.setCode(...)`.
5. Keep audio playback under visual-strudel control. Do not port `window.synth`, TinySynth, GSAP timing, page counters, or Vue runtime into the website.

This gives visual-strudel a rhythm composition tool without duplicating Strudel's scheduler, audio output, or editor lifecycle.

## Current Visual-Strudel Integration Pattern

The `gtr-cof` integration is the best local precedent:

- `pnpm-workspace.yaml` includes `packages/*`, so new packages are discovered automatically.
- `packages/gtr-cof` is framework-independent and exports core/app/view-model/adapter modules from `src/index.ts`.
- `website/package.json` depends on `@strudel/gtr-cof` through `workspace:*`.
- `website/src/repl/components/panel/Panel.jsx` imports the tab, registers a tab name, and routes tab content in `PanelContent`.
- `website/src/repl/components/panel/GtrCofTab.jsx` is a React component that owns UI state, derives view models, previews generated Strudel code, and writes code to the editor.
- Generated code is inserted with `context.editorRef.current.setCode(next)`.
- The feature does not auto-evaluate after pushing code.

The rhythm-cycle integration should copy this structure closely.

## Rhythm-Circle Source Structure

Relevant source files:

- `js/rhythmClock.vue`: top-level Vue component. Owns tempo, three tracks, subdivisions, animation state, shift/reset/load behavior, URL parameter persistence, keyboard spacebar play/pause, and page-load counting.
- `js/rhythmCircle.vue`: renders one SVG circle with `ndiv` nodes, computes node positions, computes which node is currently under the rotating hand, and loads boolean rhythm arrays into child nodes.
- `js/rhythmNode.vue`: toggles active state and directly calls `window.synth.noteOn(...)` when active and playing.
- `js/presets.vue`: stores named rhythm presets, applies presets per track, detects whether a track matches a preset, and exports MIDI through `jzz` plus `jzz-midi-smf`.
- `js/synth.js`: creates a TinySynth instance through `jzz`.
- `js/l12n.js`: stores English/French labels and credits.
- `index.css`: standalone layout, Quicksand font, track colors, SVG node styling, modal and button styles.
- `tests/unit/*.test.js`: component tests for clock behavior, circle geometry, node toggling/playback, presets, MIDI export stubs, and localization.

Default behavior:

- Three rhythm layers.
- Default subdivisions: `[8, 8, 16]`.
- Default tempo: `30` measures per minute.
- Default MIDI keys: `[38, 36, 44, 42, 43, 44, 45, 46]`.
- Default track labels: snare, kick, hi-hat.
- Presets include Tresillo, Son, Shiko, Soukous, Rumba, Bossa Nova, Gahu, Samba, Fume-fume, Bembe, Steve Reich, and Basic 1-4.

## Common Parts

`rhythm-circle` and `visual-strudel` already share several concepts:

- Both are browser-based music tools.
- Both represent rhythms as cyclic patterns.
- Both have a visual UI that edits musical structures and emits playback data.
- Both use JavaScript modules and Vite-era tooling.
- Both run tests with Vitest or Node test tooling.
- Both can express percussion tracks as sample names and pattern structure.
- Both support generated musical output: `rhythm-circle` exports MIDI, while visual-strudel evaluates Strudel source code.
- Both can treat tempo as a cycle-level concept. `rhythm-circle` calls it measures per minute; visual-strudel code can represent the same idea with `setcps(tempo / 60)`.

The strongest common abstraction is:

```text
visual rhythm state -> generated musical code/data -> target playback engine
```

For visual-strudel, the target should be generated Strudel code, not direct WebAudio or MIDI playback.

## Major Differences

### Framework

`rhythm-circle` is Vue 2.7 with `.vue` single-file components. `visual-strudel` website UI is React 19 inside Astro. Importing Vue into the website would add a second UI framework, duplicate runtime conventions, and make panel state awkward.

Recommendation: port the UI to React and move reusable logic into plain TypeScript or JavaScript modules.

### Audio Ownership

`rhythm-circle` plays notes directly from `rhythmNode.vue` through `window.synth.noteOn(9, midiKey, 100)`. Visual-strudel already owns audio setup, scheduler, samples, MIDI/OSC targets, transport, update button, and cleanup.

Recommendation: remove direct playback from the integrated package. The panel should preview code and push code only. A later phase can add an optional audition action by pushing/evaluating through existing REPL APIs, but that should be explicit.

### Scheduler And Animation

`rhythm-circle` uses GSAP/TweenLite to animate a rotating SVG hand. Visual-strudel's playback is scheduler-driven after code evaluation. The tab can show a local hand animation for editing, but it should not imply that it is synchronized to Strudel playback unless wired to the REPL scheduler.

Recommendation: phase 1 renders a static editable cycle or local UI preview; phase 2 may add passive animation while editing; phase 3 may explore scheduler-synced highlighting.

### Data Ownership

Current rhythm state is implicit in Vue component instances and `$refs.nodes`. That makes it hard to generate code, test logic, or integrate with React.

Recommendation: represent state explicitly:

```ts
type RhythmCycleModel = {
  tempoMpm: number;
  tracks: RhythmTrack[];
};

type RhythmTrack = {
  id: string;
  label: string;
  sound: string;
  midiKey: number;
  color: string;
  subdivisions: number;
  steps: readonly boolean[];
};
```

The React UI should render from this model and update it with pure reducer-style messages.

### Persistence

`rhythm-circle` writes URL query params directly. Visual-strudel uses hash/shared code state and nanostore settings for persistent UI state.

Recommendation: start with transient panel state, plus import/export string helpers in the package. Do not modify the browser URL from the tab. If persistence is needed later, store defaults in `settings.mjs` or encode state in generated comments.

### MIDI Export

`rhythm-circle` can export a MIDI file through `jzz-midi-smf`. Visual-strudel does not need MIDI export for a first integration, because the main value is Strudel code generation.

Recommendation: keep MIDI export optional and adapter-isolated. If added, implement it from the pure model and lazy-load `jzz`/`jzz-midi-smf` from the website tab, not from the core package entrypoint.

### Styling

`rhythm-circle` uses standalone global CSS, Quicksand fonts, large controls, white buttons, and fixed SVG sizing. Visual-strudel uses Tailwind classes, theme variables, `text-foreground`, `bg-background`, `bg-lineHighlight`, `border-muted`, and compact panel tabs.

Recommendation: preserve the circular rhythm visual identity and track colors, but implement styles with visual-strudel conventions.

### Licensing

`visual-strudel` is AGPL-3.0-or-later. `rhythm-circle/LICENSE` is GPL-3.0. The integration should preserve attribution, keep license notices with copied or adapted code, and avoid silently relicensing source-derived files.

Recommendation: add package README/license attribution during the package copy/extraction phase and mark adapted files clearly where needed.

## What To Port

Port these parts into `@strudel/rhythm-cycle`:

- Default model: tempo, tracks, subdivisions, sounds, MIDI keys, colors.
- Preset definitions and labels.
- Pure step operations: toggle step, set subdivisions, load preset, reset track, reset all, rotate clockwise, rotate counterclockwise.
- Geometry helpers: node position on a circle, hand rotation angle, active/highlighted step calculation.
- State codec helpers: compact encode/decode for rhythms and subdivisions.
- Strudel code generator.
- Optional MIDI data/export adapter, isolated from core.

Rewrite these parts in React inside visual-strudel:

- Circular SVG editor.
- Track controls for sound, subdivisions, rotation, reset, preset load.
- Code preview, copy, replace/append mode, push code.
- Optional local visual playhead.

Do not port these parts directly:

- Vue components.
- `window.synth`.
- TinySynth/JZZ direct playback in node watchers.
- GSAP as a required dependency.
- Page-load counter API call.
- Direct query-string mutation from the panel.
- Standalone `index.html`, fonts, full-page modal UI, or global CSS.

## Strudel Code Generation

The generator should produce code that a Strudel user can edit immediately. Use sample names available in visual-strudel by default:

- kick: `bd`
- snare: `sd`
- hi-hat: `hh`

Example output after loading or drawing a three-track rhythm:

```js
setcps(30 / 60)

stack(
  s("sd ~ ~ sd ~ ~ sd ~"),
  s("bd ~ ~ bd ~ ~ bd ~"),
  s("hh ~ ~ ~ hh ~ hh ~ ~ ~ hh ~ hh ~ ~ ~")
)
```

For each track, map `true` to the track sound and `false` to `~`. The string length equals the track subdivision count. This preserves arbitrary rhythm-circle patterns without requiring Euclidean compression.

The empty initial model should generate either a silent template or omit empty tracks in a predictable way; it should not produce invalid `stack()` code.

Add optional generator modes later:

- `stack`: one `stack(...)` with all active tracks.
- `selected-track`: only the current track.
- `struct`: `s("bd").struct("x ~ ~ x ...")`.
- `euclid`: when a pattern exactly matches a Euclidean rhythm, emit `s("bd(3,8,rotation)")`.
- `midi`: export MIDI from the same model.

Do not auto-run generated code. Use the same replace/append workflow as `GtrCofTab`.

## Proposed Package API

Package path:

```text
packages/rhythm-cycle
```

Package name:

```json
{
  "name": "@strudel/rhythm-cycle"
}
```

Suggested module layout:

```text
packages/rhythm-cycle/src/core/model.ts
packages/rhythm-cycle/src/core/presets.ts
packages/rhythm-cycle/src/core/operations.ts
packages/rhythm-cycle/src/core/geometry.ts
packages/rhythm-cycle/src/app/messages.ts
packages/rhythm-cycle/src/app/update.ts
packages/rhythm-cycle/src/view-models/dashboard.ts
packages/rhythm-cycle/src/adapters/strudel-code.ts
packages/rhythm-cycle/src/adapters/state-codec.ts
packages/rhythm-cycle/src/adapters/midi-export.ts
packages/rhythm-cycle/src/index.ts
```

Suggested exports:

```ts
createRhythmCycleModel()
update(model, message)
deriveRhythmCycleDashboard(model)
createCircleViewModel(model, trackIndex)
generateStrudelCode(model, target)
encodeRhythmCycleState(model)
decodeRhythmCycleState(encoded)
PRESETS
DEFAULT_TRACKS
```

## Proposed Website UI

Add:

```text
website/src/repl/components/panel/RhythmCycleTab.jsx
```

Register in:

```text
website/src/repl/components/panel/Panel.jsx
website/package.json
```

Initial tab responsibilities:

- Own local `RhythmCycleModel` state with React `useState`.
- Render compact controls for tempo and per-track subdivisions/sounds.
- Render three concentric SVG rhythm circles.
- Let users toggle steps by clicking nodes.
- Provide preset buttons per track.
- Provide reset and rotate actions.
- Show generated Strudel code in a textarea.
- Provide `copy` and `push code` buttons.
- Provide replace/append mode.

Panel tab name:

```js
rhythmCycle: 'rhythm-cycle'
```

Recommended editor push helper:

```js
function pushGeneratedCode(context, generatedCode, mode = 'replace') {
  const editor = context.editorRef.current;
  if (!editor) return;

  const current = editor.code ?? '';
  const next = mode === 'append' && current.trim()
    ? `${current.trimEnd()}\n\n${generatedCode}`
    : generatedCode;

  editor.setCode(next);
}
```

## Risks

- Importing Vue directly would increase UI complexity and bundle size.
- Direct TinySynth playback would conflict with visual-strudel audio initialization and user expectations.
- A local animated hand could drift from Strudel playback if presented as synchronized.
- Current rhythm-circle tests rely on Vue refs; the pure model extraction should be tested independently before rebuilding the UI.
- The rhythm-circle package name is inconsistent in the request (`rhythm-circle`, `rythm-cycle`, `rythm-cycle`, `cisual-strudel`). Use `@strudel/rhythm-cycle` for the integrated package and `rhythm-cycle` for the UI tab.

## Acceptance Criteria

- `@strudel/rhythm-cycle` is a workspace package with pure state, operations, presets, geometry, codecs, and Strudel code generation.
- `rhythm-cycle` appears as a visual-strudel panel tab.
- Users can toggle rhythm steps in three circular tracks.
- Users can change tempo, subdivisions, track sounds, presets, and rotations.
- Generated Strudel code updates when the visual model changes.
- `copy` copies the generated code.
- `push code` writes generated code into the active editor buffer.
- The feature works in both right-panel and bottom-panel modes.
- No direct playback, TinySynth, Vue runtime, page counter, or URL mutation is included in the first integration.
- Package tests and website build pass.
