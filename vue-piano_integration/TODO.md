# Vue Piano Roll Integration TODO

This TODO defines detailed steps to develop the `vue-piano` integration into `visual-strudel`, following the implemented `gtr-cof` and `rhythm-cycle` integration patterns.

## Phase 0: Confirm Scope

- [ ] Confirm user-facing naming:
  - Docs folder: `vue-piano_integration`
  - Workspace package: `packages/piano-roll`
  - NPM package name: `@strudel/piano-roll`
  - Panel tab label: recommended `piano`
- [ ] Treat `/home/kalden/projects/vue-piano-roll-demo/LICENSE` as MIT and keep attribution if copying demo data or logic.
- [ ] Decide whether first version must support drag/resize. Recommended first version: click-to-add, select, delete, clear, load demo, generate code.
- [ ] Decide whether exact `vue-piano-roll` component parity is required. Recommended first version: native React editor using the same data model.

## Phase 1: Create Workspace Package

- [ ] Create `visual-strudel/packages/piano-roll`.
- [ ] Add `packages/piano-roll/package.json`:
  - `name`: `@strudel/piano-roll`
  - `version`: `0.0.0`
  - `type`: `module`
  - `main`: `index.mjs`
  - `scripts.build`: `vite build`
  - `scripts.test`: `node --test --experimental-strip-types test/**/*.test.ts`
  - `license`: `MIT`
  - `devDependencies.vite`: align with local workspace packages.
- [ ] Add `packages/piano-roll/vite.config.js` based on `packages/rhythm-cycle/vite.config.js`.
- [ ] Add `packages/piano-roll/index.mjs`.
- [ ] Add `packages/piano-roll/README.md` with source demo attribution.

## Phase 2: Extract Model And Demo Data

- [ ] Create `src/core/model.ts`.
- [ ] Define `PianoRollNote`:
  - `id`
  - `start`
  - `length`
  - `note`
  - `velocity`
  - `color`
  - `selected`
- [ ] Define `PianoRollModel`:
  - `notes`
  - `length`
  - `rangeBottom`
  - `rangeTop`
  - `zoomX`
  - `zoomY`
  - `sound`
  - `nextId`
- [ ] Use source defaults:
  - `length: 16`
  - `rangeBottom: "F#2"`
  - `rangeTop: "D#3"`
  - `zoomX: 1`
  - `zoomY: 1`
  - `sound: "piano"`
- [ ] Create `src/core/demo-data.ts`.
- [ ] Copy/adapt `app/assets/demoData.ts` as `DEMO_NOTES`.
- [ ] Implement `createPianoRollModel(overrides?)`.
- [ ] Add model tests for defaults and demo note count.

## Phase 3: Note And Range Helpers

- [ ] Create `src/core/range.ts`.
- [ ] Implement note-name to MIDI conversion using existing Strudel-compatible naming.
- [ ] Prefer importing from `@strudel/core` only if it does not pull browser/runtime dependencies into the package tests.
- [ ] Otherwise implement a small local converter for note labels like `F#2`, `Bb3`, `C4`.
- [ ] Implement MIDI to note-name conversion.
- [ ] Implement `getPitchRange(rangeBottom, rangeTop)`.
- [ ] Ensure range returns rows from high note to low note for rendering.
- [ ] Implement range validation and clamping.
- [ ] Add tests for:
  - `F#2` to `D#3`
  - enharmonic notes
  - invalid ranges

## Phase 4: Editing Operations

- [ ] Create `src/core/operations.ts`.
- [ ] Implement `addNote(model, noteInput)`.
- [ ] Implement `updateNote(model, id, patch)`.
- [ ] Implement `selectNote(model, id, mode?)`.
- [ ] Implement `clearSelection(model)`.
- [ ] Implement `deleteSelectedNotes(model)`.
- [ ] Implement `deleteNote(model, id)`.
- [ ] Implement `clearNotes(model)`.
- [ ] Implement `loadDemoNotes(model)`.
- [ ] Implement `setLength(model, length)`.
- [ ] Implement `setRange(model, rangeBottom, rangeTop)`.
- [ ] Implement `setZoom(model, zoomX, zoomY)`.
- [ ] Implement `setSound(model, sound)`.
- [ ] Quantize `start` and `length` to an initial grid step, e.g. `0.5`.
- [ ] Clamp note starts and lengths inside the model length.
- [ ] Keep all operations immutable.
- [ ] Add operation tests.

## Phase 5: App Messages

- [ ] Create `src/app/messages.ts`.
- [ ] Define messages:
  - `NoteAdded`
  - `NoteUpdated`
  - `NoteSelected`
  - `SelectionCleared`
  - `SelectedNotesDeleted`
  - `NoteDeleted`
  - `NotesCleared`
  - `DemoLoaded`
  - `LengthChanged`
  - `RangeChanged`
  - `ZoomChanged`
  - `SoundChanged`
- [ ] Create `src/app/update.ts`.
- [ ] Implement `update(model, message)`.
- [ ] Add reducer tests.

## Phase 6: View Model

- [ ] Create `src/view-models/piano-roll.ts`.
- [ ] Define row view model:
  - note label
  - MIDI number
  - row index
  - is accidental
- [ ] Define column view model:
  - step index
  - x position
  - label
  - is bar boundary
- [ ] Define note rectangle view model:
  - id
  - x
  - y
  - width
  - height
  - note label
  - selected
  - color
  - velocity
- [ ] Implement `derivePianoRollViewModel(model, dimensions?)`.
- [ ] Add tests for geometry:
  - note with `start: 0`, `length: 1`
  - note with fractional start/length
  - selected note state

## Phase 7: State Codec

- [ ] Create `src/adapters/state-codec.ts`.
- [ ] Implement `encodePianoRollState(model)`.
- [ ] Implement `decodePianoRollState(encoded)`.
- [ ] Return typed parse results instead of throwing for UI decode paths.
- [ ] Include:
  - notes
  - length
  - range
  - sound
- [ ] Add round-trip tests.

## Phase 8: Strudel Code Generator

- [ ] Create `src/adapters/strudel-code.ts`.
- [ ] Define targets:
  - `sequence`
  - `stacked-notes`
  - `selected-notes`
- [ ] Implement `groupNotesByStart(notes)`.
- [ ] Implement chord-group output for notes sharing a start:
  - one note: `C3`
  - chord: `[C3,E3,G3]`
  - empty step: `~`
- [ ] Implement `generateSequenceCode(model)` for quantized step output.
- [ ] Implement `generateStackedNotesCode(model)` for notes with arbitrary starts/lengths if needed.
- [ ] Emit `.s("${model.sound}")`.
- [ ] Keep generated code valid when there are no notes, e.g. `note("~").s("piano")`.
- [ ] Add generator tests:
  - empty model
  - source demo notes
  - simultaneous notes
  - selected notes only
  - fractional starts/lengths

## Phase 9: Package Exports

- [ ] Create `src/index.ts`.
- [ ] Export model, demo data, helpers, operations, messages, update, view models, codecs, and generator.
- [ ] Ensure the package main entrypoint does not import React, Vue, Nuxt, Tone.js, browser globals, or website internals.
- [ ] Run `pnpm --filter @strudel/piano-roll test`.
- [ ] Run `pnpm --filter @strudel/piano-roll build`.

## Phase 10: Website Dependency

- [ ] Add `@strudel/piano-roll: "workspace:*"` to `website/package.json`.
- [ ] Run `pnpm install` if the lockfile needs updating.
- [ ] Keep lockfile changes scoped to the new workspace package and website dependency.

## Phase 11: Create React Panel Tab

- [ ] Create `website/src/repl/components/panel/PianoRollTab.jsx`.
- [ ] Import from `@strudel/piano-roll`:
  - `createPianoRollModel`
  - `derivePianoRollViewModel`
  - `generateStrudelCode`
  - `update`
  - `DEMO_NOTES` or `loadDemo` message
- [ ] Use local React state for the model.
- [ ] Use `useMemo` for the view model and generated code.
- [ ] Add controls:
  - sound
  - length
  - range bottom
  - range top
  - zoom X
  - zoom Y
  - target
  - push mode, default `append`
- [ ] Add actions:
  - load demo
  - clear
  - delete selected
  - copy
  - push code
- [ ] Implement push through `context.editorRef.current.setCode(...)`.
- [ ] Do not auto-evaluate.

## Phase 12: Render Editable Piano Roll

- [ ] Render a constrained panel area that works in both right and bottom panel modes.
- [ ] Render pitch labels on the left.
- [ ] Render time columns across the top or grid background.
- [ ] Render note rectangles over the grid.
- [ ] Click an empty grid cell to add a note.
- [ ] Click a note to select it.
- [ ] Use keyboard `Delete`/`Backspace` for selected notes if focus is inside the tab.
- [ ] Use visual-strudel styles:
  - `text-foreground`
  - `bg-background`
  - `bg-lineHighlight`
  - `border-muted`
- [ ] Avoid nested cards and oversized explanatory text.
- [ ] Avoid importing Nuxt CSS or `vue-piano-roll/dist/vue-piano-roll.css` globally.

## Phase 13: Panel Registration

- [ ] Edit `website/src/repl/components/panel/Panel.jsx`.
- [ ] Import `PianoRollTab`.
- [ ] Add tab name:

  ```js
  piano: 'piano',
  ```

- [ ] Add `PanelContent` route:

  ```js
  case tabNames.piano:
    return <PianoRollTab context={context} />;
  ```

- [ ] Verify tab labels remain short enough for the available menu width.

## Phase 14: Optional Vue Bridge Alternative

Only do this if the React implementation is rejected or exact `vue-piano-roll` behavior is required.

- [ ] Add `vue` and `vue-piano-roll` dependencies to the website or a dedicated wrapper package.
- [ ] Create a custom element wrapper around `PianoRoll`.
- [ ] Mount/unmount Vue cleanly inside `PianoRollTab.jsx`.
- [ ] Scope `vue-piano-roll` CSS so it does not leak into visual-strudel.
- [ ] Keep Tone.js out of the bridge unless explicitly requested.
- [ ] Document bundle-size and maintenance tradeoffs.

## Phase 15: Tests

- [ ] Add package tests under `packages/piano-roll/test`.
- [ ] Cover:
  - model defaults
  - demo data
  - note range helpers
  - operations
  - reducer
  - view model geometry
  - state codec
  - Strudel generator
- [ ] Consider a lightweight website component test only if an established React test pattern exists in the repo.

## Phase 16: Validation

- [ ] Run `pnpm --filter @strudel/piano-roll test`.
- [ ] Run `pnpm --filter @strudel/piano-roll build`.
- [ ] Run `pnpm --filter @strudel/website build`.
- [ ] Start dev server.
- [ ] Open REPL.
- [ ] Open panel.
- [ ] Select `piano`.
- [ ] Add notes.
- [ ] Select/delete notes.
- [ ] Load demo.
- [ ] Change range and length.
- [ ] Change sound.
- [ ] Copy generated code.
- [ ] Push generated code and confirm it appends by default.
- [ ] Press visual-strudel `update` and confirm playback.
- [ ] Test both right-panel and bottom-panel modes.

## Done Criteria

- [ ] `packages/piano-roll` exists as `@strudel/piano-roll`.
- [ ] Package is pure and tested.
- [ ] Website depends on the package.
- [ ] `PianoRollTab.jsx` is registered in the panel.
- [ ] Users can compose notes in a piano-roll grid.
- [ ] Generated Strudel code is valid and editable.
- [ ] Push appends code by default.
- [ ] No Nuxt, Vue runtime, or Tone.js transport is included in the first implementation.
- [ ] Package tests and website build pass.
