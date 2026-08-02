# Visual Strudel Parameter Audit

This audit compares the current `gtr-cof-strudel` standalone GUI controls with capabilities present in the local `../visual-strudel` checkout.

## GUI Parameters

| GUI parameter | Recode state/API | Existing `visual-strudel` support | Integration status |
| --- | --- | --- | --- |
| Tonic | `tonicChromaticIndex`, `tonicNaturalChromaticIndex` | Supported conceptually by `@strudel/tonal` scale strings such as `C:major`; no guitar-dashboard tonic selector exists. | Needs adapter mapping. |
| Scale family | `scaleFamilyIndex` | Supported partly by `@strudel/tonal`/Tonal scale names for common scales. Legacy families `diatonic`, `harmonic minor`, `jazz minor`, `whole tone`, and `diminished` need explicit mapping. | Needs adapter mapping and parity checks. |
| Mode | `modeIndex` | Supported conceptually by tonal scale names/modes. Legacy mode labels/indexes are not first-class GUI parameters in `visual-strudel`. | Needs adapter mapping. |
| Tuning | `tuningIndex`, `TUNINGS` | No first-class guitar/fretboard tuning UI found. Strudel has pitch/note systems but not this instrument-tuning catalog. | Must be provided by `@strudel/gtr-cof`. |
| Fretboard label mode | `fretboardLabelType` | No equivalent global Strudel parameter found. | Must be provided by `@strudel/gtr-cof`. |
| Left handed | `isLeftHanded` | No equivalent global Strudel parameter found. | Must be provided by `@strudel/gtr-cof`. |
| Flip nut | `isNutFlipped` | No equivalent global Strudel parameter found. | Must be provided by `@strudel/gtr-cof`. |
| Theme | `theme` | Supported by the website/REPL settings through CodeMirror themes and site dark/light styling. | Can integrate with existing settings or remain local. |
| Sound enabled | `soundEnabled` | Supported conceptually by `@strudel/webaudio`, REPL playback, and `hush`; not the same as a local guitar-dashboard sound toggle. | Needs adapter decision. |
| Circle chord selection | `selectedChordChromaticIndex`, `selectedChordDegrees` | Strudel supports chord/note patterns, voicings, and tonal functions; no circle-of-fifths chord-selection UI found. | Must be provided by `@strudel/gtr-cof`, with optional pattern export. |
| Fretboard note toggles | `toggledNoteMask`, `midiToggledNoteMask` | MIDI package supports input/output; no guitar fretboard note-toggle UI found. | Must be provided by `@strudel/gtr-cof`, with optional MIDI/pattern bridge. |
| Circle color legend | view model/UI only | Strudel has visual feedback and theming, but not these guitar-dashboard semantic colors. | Must be provided by `@strudel/gtr-cof`. |

## Relevant Local `visual-strudel` Packages

- `@strudel/tonal`: tonal scale, note, interval, chord-related functions.
- `@strudel/midi`: MIDI input/output support.
- `@strudel/webaudio`: browser audio engine and playback support.
- `@strudel/draw`: drawing helpers for visual output.
- `@strudel/repl`: web component and integrated UI package.
- `@strudel/web`: browser entrypoint that exports core, tonal, mini, edo, webaudio, and transpiler.
- Website settings include editor/theme controls in `website/src/repl/components/panel/SettingsTab.jsx`.

## Conclusion

Not all GUI parameters currently exist as `visual-strudel` parameters.

The Strudel codebase provides strong underlying music/audio/MIDI/theme primitives, but guitar-dashboard-specific state such as tunings, fretboard orientation, nut flip, label mode, circle chord selection, and note-toggle masks must be carried by the new `@strudel/gtr-cof` package.

The safest integration approach is:

1. Keep all guitar-dashboard-specific parameters inside `@strudel/gtr-cof`.
2. Map tonic/scale/mode to Strudel/Tonal scale strings where possible.
3. Add optional exports that turn selected chords or toggled notes into Strudel note/chord pattern snippets.
4. Use existing Strudel theme/audio/MIDI services only at the adapter layer.

## Code Generation Plan

The recode now exposes pure Strudel code generation from GUI state.

Supported generated targets:

- current scale: `note("0 1 2 3 4 5 6").scale("C:major").s("gm_acoustic_guitar_steel")`
- selected circle chord: `note("0,2,4").scale("C:major").s("gm_acoustic_guitar_steel")`
- toggled fretboard notes: `note("C4 E4 G4").s("gm_acoustic_guitar_steel")`
- dashboard pattern: combined `stack(...)` output

The `.s(...)` sound is derived from the selected GUI tuning when Strudel sound is set to `Auto from tuning`. Guitar-like tunings use `gm_acoustic_guitar_steel`, bass tunings use `gm_acoustic_bass`, violin-family tunings use their matching GM soundfont names, and banjo uses `gm_banjo`.

The GUI can also override the auto sound with common Strudel synths and sounds:

- `sawtooth`
- `saw`
- `supersaw`
- `triangle`
- `square`
- `sine`
- `white`
- `pink`
- `brown`
- selected General MIDI soundfont names such as `gm_acoustic_guitar_steel`, `gm_acoustic_bass`, `gm_violin`, `gm_viola`, `gm_cello`, and `gm_banjo`

Exact mappings currently include the common diatonic modes, harmonic minor root mode, whole tone, and diminished. Jazz minor maps approximately to Strudel/Tonal `melodic minor`. Harmonic-minor and jazz-minor derived modes still need explicit verification against Strudel/Tonal accepted scale names.
