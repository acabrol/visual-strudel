# Vue Piano Roll Integration Study

This document studies how to integrate `vue-piano-roll-demo` into `visual-strudel` as a piano-roll composition panel that can generate Strudel code and push that code into the main editor.

Reference projects:

- Source demo: `/home/kalden/projects/vue-piano-roll-demo`
- Source component dependency: `vue-piano-roll`
- Target app: `/home/kalden/projects/visual-strudel`
- Existing integration references:
  - `/home/kalden/projects/visual-strudel/gtr-cof_integration.md`
  - `/home/kalden/projects/visual-strudel/rythm-cycle_integration/STUDY.md`
  - `packages/gtr-cof`
  - `packages/rhythm-cycle`
  - `website/src/repl/components/panel/GtrCofTab.jsx`
  - `website/src/repl/components/panel/RhythmCycleTab.jsx`

## Summary Recommendation

Do not embed the Nuxt/Vue demo directly into visual-strudel. Instead, follow the existing `gtr-cof` and `rhythm-cycle` pattern:

1. Create a pure workspace package at `packages/piano-roll` named `@strudel/piano-roll`.
2. Extract the reusable note data model, demo data, editing operations, range helpers, view models, codecs, and Strudel code generation into framework-independent modules.
3. Build a React `PianoRollTab.jsx` in `website/src/repl/components/panel`.
4. Generate Strudel code such as `note("...").s("piano")` from edited notes.
5. Push generated code through `context.editorRef.current.setCode(...)`, defaulting to append.
6. Keep playback/evaluation under visual-strudel control. Do not port Tone.js transport playback into the first integration.

The source demo proves the desired editing workflow, but the target integration should fit visual-strudel's React/Astro app, workspace packages, editor context, and audio lifecycle.

## Current Visual-Strudel Integration Pattern

The established pattern is:

- Put reusable domain logic in `packages/*`.
- Name packages as `@strudel/<feature>`.
- Export pure core/app/view-model/adapter modules from `src/index.ts`.
- Add `workspace:*` dependency to `website/package.json`.
- Add one React tab under `website/src/repl/components/panel`.
- Register the tab in `website/src/repl/components/panel/Panel.jsx`.
- Keep tab state local unless persistent settings are explicitly needed.
- Preview generated Strudel code in the panel.
- Let `copy` copy the generated code.
- Let `push code` write to the active editor.
- Do not auto-evaluate generated code.

This is already implemented for `gtr-cof` and `rhythm-cycle`, so `vue-piano` should reuse the same architecture.

## Source Demo Structure

Relevant source files:

- `package.json`: Nuxt 4 demo app with dependencies on `vue-piano-roll`, `tone`, `@iconify/vue`, and Tailwind 4 tooling.
- `nuxt.config.ts`: registers app CSS and `vue-piano-roll/dist/vue-piano-roll.css`.
- `app/pages/index.vue`: full demo page with title, transport, stylized/non-stylized piano roll, note JSON preview, and note event forwarding to the transport.
- `app/pages/simple.vue`: simplified page with the same piano-roll component plus a compact transport.
- `app/components/TheTransport.vue`: Tone.js playback controls, BPM, synth selection, zoom controls, note event attack/release handling.
- `app/components/PlayPause.vue`: small Vue play/pause icon component.
- `app/assets/demoData.ts`: demo `PianoRollNote[]` data.
- `README.md`: documents the source component/demo.
- `LICENSE`: MIT license, copyright Adam Howard.

The core source data model visible in the demo is:

```ts
type PianoRollNote = {
  id: number;
  start: number;
  length: number;
  note: string;
  velocity: number;
  color: string;
  selected: boolean;
};
```

The demo also uses:

- `current-tick`: playback cursor.
- `range-bottom`: example `F#2`.
- `range-top`: example `D#3`.
- `zoom-x` and `zoom-y`.
- `length`: example `16`.
- `shadow-map`: optional guide notes/chords.
- `on-note-event`: callback used by `TheTransport` to trigger Tone synths.

## Common Parts

`vue-piano-roll-demo` and `visual-strudel` overlap in useful ways:

- Both are browser-based music tools.
- Both use Vite-era JavaScript/TypeScript tooling.
- Both work with note names such as `B2`, `C3`, `F#2`.
- Both represent time in editable grid units.
- Both can map notes to playback events.
- Both can visualize notes in a piano-roll style:
  - `vue-piano-roll` is an editable Vue piano roll.
  - `@strudel/draw` has `pianoroll`, `punchcard`, and `drawPianoroll` visualization helpers for evaluated Strudel patterns.
- Both can use piano/synth sound targets:
  - the demo uses Tone synths.
  - visual-strudel uses Strudel audio engines and `note(...).s(...)`.
- Both can support range, zoom, current tick, and note colors conceptually.

The common integration abstraction is:

```text
editable piano-roll note model -> generated Strudel pattern code -> visual-strudel editor/playback
```

## Major Differences

### Framework And App Shell

`vue-piano-roll-demo` is a Nuxt/Vue app. visual-strudel's website is Astro plus React. Importing Nuxt or mounting a Vue app inside the panel would add a second application runtime and duplicate routing/state conventions.

Recommendation: do not port Nuxt pages. Rebuild the tab in React using a pure package model. Use the source demo as behavior/reference data.

### Component Dependency

The source app depends on `vue-piano-roll`, a Vue component. visual-strudel cannot use a Vue SFC directly from React without extra bridging.

Options:

- Preferred: implement a visual-strudel-native React piano roll that uses the same note model.
- Alternative: wrap `vue-piano-roll` as a custom element or micro-mounted Vue component inside `PianoRollTab.jsx`.

Recommendation: start with the React implementation. Use the Vue component only if exact feature parity is required and the extra runtime cost is accepted.

### Playback Ownership

The source transport uses Tone.js directly:

- `Tone.Transport`
- `Tone.PolySynth`
- synth selection
- `triggerAttack` / `triggerRelease`
- BPM changes

visual-strudel already owns:

- audio initialization
- scheduler lifecycle
- play/update controls
- WebAudio, MIDI, OSC targets
- sample/synth loading
- pattern state and cleanup

Recommendation: do not port Tone.js playback to the first integration. Generate Strudel code and rely on the existing REPL play/update workflow.

### Editable Versus Evaluated Piano Roll

visual-strudel already has a piano-roll visualization in `packages/draw/pianoroll.mjs`, but it is a visualization of evaluated patterns, not an editor. `vue-piano-roll` is an editor.

Recommendation: keep the new `vue-piano` tab as a composition/editing tool. Do not modify `@strudel/draw` for the first phase.

### Time Representation

The demo uses numeric `start` and `length` in ticks over a `length` of `16`. Strudel mini-notation has compact duration syntax, but arbitrary overlapping notes are not always best represented as a single mini-notation string.

Recommendation: generate robust Strudel code using `seq(...)`/`stack(...)`-style pattern fragments or explicit per-note fragments with `.late(...)`/`.fast(...)` only if needed. Start with a simple grid-safe generator for quantized notes.

### Chords And Overlap

The demo note data can overlap and can contain multiple notes at the same start time. Strudel can express chords with commas: `note("[c3,e3,g3]")`, but durations and partial offsets need careful handling.

Recommendation: group notes by `start`, emit chord groups for simultaneous notes, and support lengths through `@duration` or separate target modes after tests confirm the generated code is accepted by Strudel.

### Styling

The demo uses Tailwind 4, Nuxt CSS, and the default `vue-piano-roll` stylesheet. visual-strudel uses Tailwind 3 config, theme variables, `text-foreground`, `bg-background`, `bg-lineHighlight`, and compact panel controls.

Recommendation: implement the React editor with visual-strudel styles. Reuse the general look of piano-roll grid rows/notes, but not the Nuxt page styling.

### Licensing

`vue-piano-roll-demo` is MIT licensed. The source dependency `vue-piano-roll` should still be verified before copying internals or styles. The demo license allows adaptation when copyright and permission notices are preserved.

Recommendation: include attribution in `packages/piano-roll/README.md` and keep notices if demo data or code is copied.

## What To Port

Port or adapt into `@strudel/piano-roll`:

- Note type and default demo notes.
- Piano range helpers.
- Note sorting/grouping.
- Grid quantization helpers.
- Editing operations:
  - add note
  - update note start/length/pitch/velocity
  - select note
  - delete selected notes
  - clear all
  - move notes
  - resize notes
- View-model helpers for rows, columns, labels, note rectangles, and selection.
- State codec for serializing notes.
- Strudel code generator.

Rewrite in React:

- Piano-roll grid.
- Note rectangle rendering.
- Pointer interactions.
- Range/zoom/length controls.
- Generated-code preview.
- `copy` and `push code` actions.

Do not port directly:

- Nuxt app shell.
- Vue SFC pages.
- Tone.js transport.
- `@iconify/vue`.
- Nuxt/Tailwind 4 setup.
- Direct `vue-piano-roll` dependency unless the bridge approach is deliberately chosen.

## Strudel Code Generation

Start with a generator that is correct for quantized notes.

Recommended first target:

```js
note("<[B2 G2] B2 [C3 A2] D3 D3 C3 B2 A2 G2 G2 A2 B2 [B2 G2] A2 [A2 C3]>")
  .s("piano")
```

For a safer first implementation, generate step-based code:

```js
// length: 16 steps
note("<B2 B2 [C3 A2] D3 D3 C3 B2 A2 G2 G2 A2 [B2 G2] B2 A2 A2 [C3 ~]>").s("piano")
```

Generator modes should eventually include:

- `sequence`: compact step sequence with chords grouped by start.
- `stacked-notes`: one line per note or voice, better for overlaps/durations.
- `selected-notes`: only selected notes.
- `json-comment`: generated code plus a comment containing serialized piano-roll state.

Default `push code` mode should be `append`, matching the current rhythm-cycle behavior requested by the user.

## Proposed Package API

Package path:

```text
packages/piano-roll
```

Package name:

```json
{
  "name": "@strudel/piano-roll"
}
```

Suggested layout:

```text
packages/piano-roll/src/core/model.ts
packages/piano-roll/src/core/notes.ts
packages/piano-roll/src/core/range.ts
packages/piano-roll/src/core/operations.ts
packages/piano-roll/src/app/messages.ts
packages/piano-roll/src/app/update.ts
packages/piano-roll/src/view-models/piano-roll.ts
packages/piano-roll/src/adapters/strudel-code.ts
packages/piano-roll/src/adapters/state-codec.ts
packages/piano-roll/src/index.ts
```

Suggested exports:

```ts
createPianoRollModel()
update(model, message)
derivePianoRollViewModel(model)
generateStrudelCode(model, target)
encodePianoRollState(model)
decodePianoRollState(encoded)
DEMO_NOTES
```

## Proposed Website UI

Add:

```text
website/src/repl/components/panel/PianoRollTab.jsx
```

Register in:

```text
website/src/repl/components/panel/Panel.jsx
website/package.json
```

Initial controls:

- length in steps
- range bottom
- range top
- zoom X
- zoom Y
- sound
- generated-code target
- push mode, default `append`

Main editor:

- vertical note rows from top range to bottom range.
- horizontal beat/tick grid.
- click empty cell to add a note.
- click note to select.
- delete selected notes.
- drag/resize can be phase 2 if the initial scope needs to stay small.

Actions:

- `copy`
- `push code`
- `clear`
- `load demo`

## Risks

- Pulling Nuxt/Vue into the Astro/React REPL would be high-friction.
- `vue-piano-roll` may not expose a framework-agnostic core, so direct reuse may be limited.
- Correct Strudel generation for overlapping arbitrary lengths is more complex than rhythm-cycle's step grid.
- Visual density is tight in the existing panel; the piano roll needs careful responsive dimensions.
- A local playback button using Tone.js would compete with Strudel's transport and audio unlock flow.

## Acceptance Criteria

- `@strudel/piano-roll` exists as a pure workspace package.
- The package has tests for model defaults, operations, view model geometry, codec, and Strudel generation.
- `piano` or `piano-roll` appears as a visual-strudel panel tab.
- The tab renders an editable piano-roll grid.
- Users can add, select, delete, clear, and load demo notes.
- Generated Strudel code updates when notes change.
- `push code` appends to the active editor by default.
- Existing REPL playback/evaluation remains controlled by visual-strudel.
- No Nuxt app shell or Tone.js transport is included in the first integration.
- Package tests and website build pass.
