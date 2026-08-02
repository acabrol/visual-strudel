# Current `gtr-cof` Behaviour Reference

This document summarizes the legacy project in `../gtr-cof` and is the baseline for the recode.

## Feature Inventory

- Single-page static TypeScript browser app.
- Generates music-theory data for scales, modes, intervals, chords, circle-of-fifths, chromatic circle, and fretboard notes.
- Renders SVG for:
  - modes panel
  - chromatic circle
  - circle of fifths
  - guitar/fretted-instrument fretboard
  - settings icons
- Supports tonic changes, mode changes, scale-family changes, chord selection, chord-interval changes, note toggles, tuning changes, left-handed fretboard, nut flip, fretboard label mode, C-at-noon circle layout, modal visibility, sound toggle, and theme toggle.
- Persists state to local storage and can encode/decode state through query string parameters.
- Plays note/chord/scale events through a sound service.
- Requests a browser wake lock on startup.

## State Shape

Legacy `State` fields:

- `index`: tonic chromatic index, with A as `0`.
- `naturalIndex`: chromatic index of the tonic natural spelling.
- `chordIndex`: selected chord chromatic index, or `-1` for no chord.
- `chordIntervals`: selected chord degree ordinals, default `[0, 2, 4]`.
- `toggledNotesBitmask`: bitmask by chromatic index.
- `scaleFamilyIndex`: selected scale family numeric index.
- `modeIndex`: selected mode chromatic index within the scale family.
- `midiToggledNotesBitmask`: bitmask by chromatic index for MIDI-triggered notes.
- `isLeftHanded`: mirrors the fretboard horizontally.
- `isNutFlipped`: reverses string ordering.
- `fretboardLabelType`: `"None"`, `"NoteName"`, or `"Interval"`.
- `circleIsCNoon`: offsets circle rendering so C is at noon.
- `tuningIndex`: index into the tuning list.
- `modalState`: `"closed"`, `"guitar-settings"`, or `"circle-settings"`.
- `sound`: enables/disables playback services.
- `theme`: `"light"` or `"dark"`.

Default state:

- C tonic: `index: 3`, `naturalIndex: 3`.
- No selected chord: `chordIndex: -1`.
- Triad chord intervals: `[0, 2, 4]`.
- Diatonic major: `scaleFamilyIndex: 0`, `modeIndex: 0`.
- Standard guitar tuning: `tuningIndex: 0`.
- C at noon, note-name labels, sound on, light theme.

## Messages And Updates

- `TonicChanged`: sets tonic indexes, clears selected chord, recalculates scale.
- `ModeChanged`: sets mode, clears selected chord, recalculates scale.
- `ChordChanged`: toggles selected chord; selecting the same chord clears it; clears manual toggles; recalculates scale.
- `Toggle`: toggles one chromatic index bit; recalculates scale.
- `ChordIntervalChange`: replaces chord intervals; if a chord is selected, clears manual toggles before recalculation.
- `ScaleFamilyChange`: sets scale family, switches to its default mode, clears selected chord, recalculates scale.
- `TuningChanged`: sets tuning index.
- `LeftHandedFretboard`: sets left-handed flag.
- `FlipNut`: sets nut-flipped flag.
- `FretboardLabelChange`: sets label mode.
- `SetCToNoon`: sets circle layout flag.
- `ModalStateChange`: sets modal state.
- `Play`: no model change; used by services.
- `ToggleSound`: toggles sound flag.
- `Theme`: toggles between light and dark, ignoring the message payload.

`updateScale` validates selected scale family and mode, rebuilds music nodes, then rewrites `toggledNotesBitmask` from nodes currently marked as toggled.

## Query String And Storage

- Local storage key: `app_state`.
- Stored value: JSON encoded full legacy `State`.
- Storage reads are validated with `StateSchema`; invalid or missing storage falls back to default state.
- Permalinks include only state keys whose values differ from `defaultState`.
- Query string values are parsed according to the existing state's runtime type:
  - booleans via `value === "true"`
  - numbers via `parseInt(value, 10)`
  - arrays/objects via `JSON.parse(`[${value}]`)`
  - strings directly
- Query parse errors fall back to the existing state.

## Rendering Outputs

- The modes panel combines scale-family controls, tonic controls, chord-interval controls, and mode controls.
- The chromatic circle renders chromatic order from `music.chromatic()`.
- The circle of fifths renders fifth order from `music.fifths()`.
- Circle rendering has note, interval, and chord rings.
- Circle note clicks raise `TonicChanged`.
- Circle interval clicks raise `Toggle`.
- Circle chord clicks raise `ChordChanged`.
- Fretboard rendering uses 16 frets, tuning-specific string count, tuning dots, note circles, and note text.
- Fretboard note clicks raise `Toggle` with both chromatic index and MIDI note.
- Fretboard title includes tuning name, tuning description, left-handed status, and nut-flipped status.
- Theme adapter sets `document.documentElement.dataset.theme` through `data-theme`.

## Side Effects

- `view/storage.ts` writes state to local storage on every render.
- `view/permalink.ts` writes a generated permalink to the permalink input and clipboard on button click.
- `view/menu.ts` attaches dropdown event listeners on first render.
- `view/theme.ts` attaches the theme button listener and updates the document theme.
- `service/player.ts` emits `Play` messages after tonic, mode, chord, or note changes when sound is enabled.
- `service/sound.ts` consumes `Play` messages and performs audio playback.
- `wakelock.ts` requests a browser wake lock during app startup.

