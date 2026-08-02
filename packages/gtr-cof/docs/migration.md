# Migration Plan

## Source Reference

The current implementation lives in `../gtr-cof`.

Key source areas:

- `src/music.ts`: note spelling, intervals, scale generation, chord numbers, MIDI index conversion.
- `src/mod.ts`: modular rotation helpers used by the current theory algorithm.
- `src/defaultState.ts`, `src/types.ts`, `src/message.ts`, `src/update.ts`: state and update model.
- `src/view.ts`: DOM/SVG rendering, query string handling, local storage.
- `src/service.ts`, `src/wakelock.ts`: side effects.
- `docs/index.html`, `src/styles`: static app shell and styling.

## Rewrite Boundaries

### Core

Pure functions only.

- Chromatic index model.
- Note spelling and accidentals.
- Scale families and modes.
- Chord derivation.
- Circle-of-fifths ordering.
- Fretboard positions and tunings.
- Serializable state.

### App

State transitions and commands, still platform-neutral.

- Initial state.
- Message/update logic.
- Undoable or replayable state transitions if useful.
- Derived view models for renderers.

### Adapters

Replaceable side-effect layers.

- Browser DOM/SVG renderer.
- URL query string codec.
- Local storage codec.
- Web MIDI input.
- Sound playback.
- Wake lock.
- Strudel integration.

## Integration Target

The future `visual-strudel` package should expose a small API instead of a full standalone app by default:

```ts
import { createGtrCofModel, deriveGuitarDashboard } from "@strudel/gtr-cof";
```

Potential package path:

```text
visual-strudel/packages/gtr-cof
```

Potential package name:

```text
@strudel/gtr-cof
```

## Acceptance Checklist

- Existing public behaviours have characterization tests.
- Core functions are pure and do not mutate shared module state.
- Rendering has a renderer-independent data model.
- Browser app works without Strudel.
- Package can be imported from a local `visual-strudel` workspace.
- Strudel integration is optional and does not make the core depend on browser-only APIs.
