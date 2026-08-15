# Rhythm-Cycle Integration TODO

This TODO defines concrete steps to develop the `rhythm-cycle` integration into `visual-strudel`, following the implemented `gtr-cof` pattern.

## Phase 0: Confirm Scope

- [ ] Treat `rhythm-circle/LICENSE` as GPL-3.0 and keep required attribution/license notices in the integrated package.
- [ ] Confirm naming:
  - Folder for planning docs: `rythm-cycle_integration`.
  - Workspace package: `packages/rhythm-cycle`.
  - NPM package name: `@strudel/rhythm-cycle`.
  - Panel tab label: `rhythm-cycle`.
- [ ] Decide whether initial MIDI export is in scope. Recommended: defer MIDI export until after Strudel code generation works.

## Phase 1: Create Workspace Package

- [ ] Create `visual-strudel/packages/rhythm-cycle`.
- [ ] Add `packages/rhythm-cycle/package.json`:
  - `name`: `@strudel/rhythm-cycle`
  - `version`: `0.0.0`
  - `type`: `module`
  - `main`: `index.mjs`
  - `scripts.build`: `vite build`
  - `scripts.test`: `node --test --experimental-strip-types test/**/*.test.ts`
  - `devDependencies.vite`: align with workspace Vite version.
- [ ] Add `packages/rhythm-cycle/vite.config.js` based on `packages/gtr-cof/vite.config.js`.
- [ ] Add `packages/rhythm-cycle/index.mjs` that exports from `src/index.ts`.
- [ ] Add `packages/rhythm-cycle/README.md` with source project attribution and integration notes.
- [ ] Add or preserve license notices required by `rhythm-circle`.

## Phase 2: Extract Core Data

- [ ] Create `src/core/model.ts`.
- [ ] Define `RhythmCycleModel`.
- [ ] Define `RhythmTrack`.
- [ ] Add defaults:
  - `tempoMpm: 30`
  - track 0: snare, `sound: "sd"`, `midiKey: 38`, `subdivisions: 8`, red color.
  - track 1: kick, `sound: "bd"`, `midiKey: 36`, `subdivisions: 8`, green color.
  - track 2: hi-hat, `sound: "hh"`, `midiKey: 44`, `subdivisions: 16`, blue color.
- [ ] Implement `createRhythmCycleModel(overrides?)`.
- [ ] Ensure every track has a `steps` array whose length equals `subdivisions`.
- [ ] Clamp subdivision input to `1..48`, matching the source app.
- [ ] Clamp tempo input to `1..99`, matching the source app.

## Phase 3: Port Presets

- [ ] Create `src/core/presets.ts`.
- [ ] Copy preset names and patterns from `rhythm-circle/js/presets.vue`.
- [ ] Normalize non-ASCII preset names only if the codebase requires ASCII. Otherwise keep display labels in data, not identifiers.
- [ ] Export `PRESETS`.
- [ ] Implement `isPresetActive(track, preset)`.
- [ ] Implement `getPresetById(id)`.
- [ ] Add tests for preset count, Tresillo, Son, Basic 1-4, and mismatched subdivision behavior.

## Phase 4: Port Operations

- [ ] Create `src/core/operations.ts`.
- [ ] Implement `setTempo(model, tempoMpm)`.
- [ ] Implement `setTrackSound(model, trackIndex, sound)`.
- [ ] Implement `setTrackSubdivisions(model, trackIndex, subdivisions)`.
- [ ] When changing subdivisions, preserve existing step values by index and fill new steps with `false`.
- [ ] Implement `toggleStep(model, trackIndex, stepIndex)`.
- [ ] Implement `loadPreset(model, trackIndex, presetId)`.
- [ ] Implement `resetTrack(model, trackIndex)`.
- [ ] Implement `resetAll(model)`.
- [ ] Implement `rotateClockwise(model, trackIndex)`.
- [ ] Implement `rotateCounterclockwise(model, trackIndex)`.
- [ ] Keep all operations immutable.
- [ ] Add tests corresponding to current Vue tests for load, reset, rotate, and toggle behavior.

## Phase 5: Add App Messages

- [ ] Create `src/app/messages.ts`.
- [ ] Define messages:
  - `TempoChanged`
  - `TrackSoundChanged`
  - `TrackSubdivisionsChanged`
  - `StepToggled`
  - `PresetToggled`
  - `TrackReset`
  - `AllReset`
  - `TrackRotatedClockwise`
  - `TrackRotatedCounterclockwise`
- [ ] Create `src/app/update.ts`.
- [ ] Implement `update(model, message)`.
- [ ] Create `src/app/model.ts` if dashboard derivation needs a stable app-level type.
- [ ] Add reducer tests.

## Phase 6: Geometry And View Models

- [ ] Create `src/core/geometry.ts`.
- [ ] Implement `getNodePosition({ cx, cy, radius, stepIndex, subdivisions })`.
- [ ] Preserve source orientation: step 0 at the top of the circle.
- [ ] Implement `getPlayingStep(theta, subdivisions)`.
- [ ] Implement `getHandRotation(theta)`.
- [ ] Create `src/view-models/dashboard.ts`.
- [ ] Implement `deriveRhythmCycleDashboard(model)`.
- [ ] Implement `createCircleViewModel(model, trackIndex, options?)`.
- [ ] Include per-node:
  - `stepIndex`
  - `x`
  - `y`
  - `isActive`
  - `isPlaying`
  - `label`
  - `trackColor`
- [ ] Add geometry tests copied from `rhythmCircle.test.js`.

## Phase 7: State Codec

- [ ] Create `src/adapters/state-codec.ts`.
- [ ] Implement `encodeRhythmCycleState(model)`.
- [ ] Implement `decodeRhythmCycleState(encoded)`.
- [ ] Support the current rhythm-circle format where useful:
  - rhythms as pipe-separated bit strings.
  - subdivisions as comma-separated integers.
  - tempo as number.
- [ ] Return parse errors as typed results instead of throwing from UI paths.
- [ ] Add round-trip tests.
- [ ] Do not mutate `window.location` in the package.

## Phase 8: Strudel Code Generator

- [ ] Create `src/adapters/strudel-code.ts`.
- [ ] Define targets:
  - `stack`
  - `selected-track`
  - `struct`
  - `euclid` later, optional.
- [ ] Implement `stepsToMiniNotation(track)`:
  - active step: track sound, e.g. `bd`.
  - inactive step: `~`.
  - preserve exact subdivision length.
- [ ] Implement `trackToStrudelCode(track, target)`.
- [ ] Implement `generateStrudelCode(model, target = "stack")`.
- [ ] Emit `setcps(${tempoMpm} / 60)` at the top.
- [ ] Emit `stack(...)` for multiple tracks.
- [ ] Omit empty tracks from `stack` unless the user chooses an explicit include-empty option.
- [ ] If all tracks are empty, emit a useful silent template rather than invalid code.
- [ ] Add tests:
  - default model output.
  - Tresillo snare output.
  - mixed subdivisions `[8, 8, 16]`.
  - append-safe generated string with no trailing side effects.

## Phase 9: Package Exports

- [ ] Create `src/index.ts`.
- [ ] Export core model, presets, operations, app update, view models, codecs, and Strudel generator.
- [ ] Ensure the package does not import React, Vue, website code, `window`, GSAP, JZZ, or TinySynth from its main entrypoint.
- [ ] Run `pnpm --filter @strudel/rhythm-cycle test`.
- [ ] Run `pnpm --filter @strudel/rhythm-cycle build`.

## Phase 10: Website Dependency

- [ ] Add `@strudel/rhythm-cycle: "workspace:*"` to `website/package.json`.
- [ ] Run `pnpm install` if the lockfile needs updating.
- [ ] Keep lockfile changes scoped to the new workspace dependency.

## Phase 11: Create React Tab

- [ ] Create `website/src/repl/components/panel/RhythmCycleTab.jsx`.
- [ ] Import:
  - `createRhythmCycleModel`
  - `deriveRhythmCycleDashboard`
  - `createCircleViewModel`
  - `PRESETS`
  - `generateStrudelCode`
  - `update`
  - relevant message helpers or constants.
- [ ] Use local React state for the model.
- [ ] Use `useMemo` for dashboard, circle view models, and generated code.
- [ ] Add tempo control.
- [ ] Add generated-code target control.
- [ ] Add replace/append push mode control.
- [ ] Add code preview textarea.
- [ ] Add `copy` button.
- [ ] Add `push code` button using `context.editorRef.current.setCode(...)`.
- [ ] Do not call `context.handleEvaluate()` automatically.

## Phase 12: Build Circular Editor UI

- [ ] Render one SVG with three concentric circles.
- [ ] Use stable `viewBox="-140 -140 280 280"` from the source app as the starting point.
- [ ] Render the outer rings at radii equivalent to `50 + 30 * trackIndex`.
- [ ] Render step nodes as SVG circles.
- [ ] Toggle steps on `pointerdown`.
- [ ] Use visual-strudel theme classes for surrounding controls.
- [ ] Use track colors from the model for SVG stroke/fill.
- [ ] Use active node fill and ring styling equivalent to source behavior.
- [ ] Keep the SVG responsive inside the right and bottom panel.
- [ ] Avoid importing source `index.css` globally.

## Phase 13: Track Controls

- [ ] Render a compact control block per track.
- [ ] Include track label.
- [ ] Include sound input/select. Start with defaults `bd`, `sd`, `hh`, `cp`, `rim`, `oh`, `ch`.
- [ ] Include subdivisions number input.
- [ ] Include rotate clockwise and counterclockwise buttons.
- [ ] Include reset track button.
- [ ] Include preset load/toggle controls.
- [ ] Add reset all button.
- [ ] Keep controls usable in `min-w-[min(600px,80vw)]` right panel and 360px bottom panel.

## Phase 14: Panel Registration

- [ ] Edit `website/src/repl/components/panel/Panel.jsx`.
- [ ] Import `RhythmCycleTab`.
- [ ] Add tab name:

  ```js
  rhythmCycle: 'rhythm-cycle',
  ```

- [ ] Add `PanelContent` route:

  ```js
  case tabNames.rhythmCycle:
    return <RhythmCycleTab context={context} />;
  ```

- [ ] Ensure `Tabs` displays the readable label `rhythm-cycle`.
- [ ] Verify existing tabs still render.

## Phase 15: Optional MIDI Export

- [ ] Defer until after the first integration unless explicitly required.
- [ ] If implemented, keep `jzz` and `jzz-midi-smf` outside the core entrypoint.
- [ ] Create `src/adapters/midi-export.ts`.
- [ ] Generate MIDI data from `RhythmCycleModel`, not DOM refs.
- [ ] Lazy-load MIDI export dependencies from `RhythmCycleTab`.
- [ ] Add a download button after Strudel code generation is stable.
- [ ] Add tests for ticks-per-quarter and per-track event placement.

## Phase 16: Tests

- [ ] Add package tests under `packages/rhythm-cycle/test`.
- [ ] Port behavior from:
  - `rhythmCircle.test.js` for geometry.
  - `rhythmClock.test.js` for defaults, tempo, reset, load, rotation.
  - `presets.test.js` for preset matching and load/reset behavior.
  - `rhythmNode.test.js` for toggle behavior, excluding direct synth playback.
- [ ] Add generator tests for Strudel output.
- [ ] Consider a small website component test only if the repo has an established React component testing pattern.

## Phase 17: Manual Validation

- [ ] Run `pnpm --filter @strudel/rhythm-cycle test`.
- [ ] Run `pnpm --filter @strudel/rhythm-cycle build`.
- [ ] Run root checks as practical:
  - `npm run test`
  - `npm run build`
- [ ] Start the visual-strudel dev server.
- [ ] Open the REPL.
- [ ] Open the panel in right-panel mode.
- [ ] Select `rhythm-cycle`.
- [ ] Toggle nodes on all three tracks.
- [ ] Change tempo.
- [ ] Change subdivisions.
- [ ] Load a preset into each track.
- [ ] Rotate a track both directions.
- [ ] Copy generated code.
- [ ] Push generated code in replace mode.
- [ ] Press visual-strudel `update` and confirm playback.
- [ ] Push generated code in append mode.
- [ ] Switch panel position to bottom and repeat basic interactions.

## Phase 18: Documentation

- [ ] Add package README examples.
- [ ] Add one generated Strudel example showing a three-track rhythm.
- [ ] Document that tempo is measures per minute and maps to `setcps(tempo / 60)`.
- [ ] Document that the panel does not auto-play or auto-evaluate.
- [ ] Document optional MIDI export only if implemented.

## Done Criteria

- [ ] `packages/rhythm-cycle` exists as `@strudel/rhythm-cycle`.
- [ ] Package has pure, tested logic with no Vue or direct browser audio in the main entrypoint.
- [ ] Website depends on `@strudel/rhythm-cycle`.
- [ ] `RhythmCycleTab.jsx` is registered in `Panel.jsx`.
- [ ] Users can create circular rhythms and push Strudel code.
- [ ] Generated code plays through the existing visual-strudel update/play workflow.
- [ ] Existing gtr-cof tab and other panel tabs still work.
- [ ] Tests/builds pass or any environment blockers are documented.
