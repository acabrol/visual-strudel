# Free-Chord-Progressions Integration Plan

## Goal

Integrate the royalty-free chord progression material from `BenLeon2001/Free-Chord-Progressions` into `visual-strudel` in a way that is useful from Strudel code, testable in the existing monorepo, and small enough to ship without bloating the core runtime.

The source project is not application code. It is a data repository containing a short README and ZIP archives of MIDI chord progressions. The integration should therefore focus on converting and exposing the progression data, not porting a library.

## Source Repository Findings

Source checkout:

```text
/storage/emulated/0/Documents/repositories/Free-Chord-Progressions
```

Top-level source files:

```text
README.md
Altered Dominant Chords.zip
EDM Progressions.zip
Freemidis2025.zip
GitHub Free Progressions.zip
Locrian Chords.zip
More Genres (EDM, Hip Hop, Reggae).zip
```

Archive inventory from `unzip -l`:

```text
Altered Dominant Chords.zip              16 entries,   4,208 bytes
EDM Progressions.zip                    100 entries,  20,460 bytes
Freemidis2025.zip                        21 entries,   6,073 bytes
GitHub Free Progressions.zip          3,459 entries, 857,586 bytes
Locrian Chords.zip                      294 entries,  73,640 bytes
More Genres (EDM, Hip Hop, Reggae).zip    9 entries,   3,146 bytes
```

`GitHub Free Progressions.zip` is the main structured dataset. Its paths are grouped by root note and scale or chord family, for example:

```text
GitHub Free Progressions/A/A Major/A_Major_V_I_ii_vii..._Progression_1.mid
GitHub Free Progressions/A/A Minor/A_Minor_i_III_VII_VI..._Progression_9.mid
GitHub Free Progressions/Gb/Gb Lydian/Gb_Lydian_..._Progression_7.mid
```

Most MIDI files are very small, typically a few hundred bytes. The file names carry useful metadata:

- root, such as `A`, `Gb`
- mode or chord family, such as `Major`, `Minor`, `Dorian`, `Lydian`, `Sus2`, `Sevenths`
- Roman-numeral progression tokens
- progression number

The README says the chords are royalty free and no license is required, but the repository does not include a formal license file. Treat this as a release and attribution risk before vendoring the dataset.

## Strudel Findings

Relevant checkout:

```text
/storage/emulated/0/Documents/repositories/visual-strudel
```

Current branch:

```text
free-chord-progession_integration
```

Relevant package boundaries:

```text
packages/tonal/
website/src/pages/learn/tonal.mdx
website/src/repl/
examples/
```

`@strudel/tonal` is the best home for runtime-facing harmony features. It already exports:

- `.scale(...)` for scale-degree to note conversion
- `.scaleTranspose(...)`
- `.transpose(...)`
- `.voicing()` and `.voicings(...)` for chord-symbol rendering
- `.rootNotes(...)`
- voicing registry helpers

This means the Free-Chord-Progressions data should be normalized into Strudel chord symbols or scale-degree progressions that feed existing `.voicing()` and `.rootNotes()` APIs.

## Recommended Product Shape

Ship the integration as a generated progression catalog plus lightweight helper functions.

Primary user experience:

```js
freeChordProgression('A major', 1)
  .voicing()
  .s('piano')
```

Alternative ergonomic API:

```js
chordProgression('free', { root: 'A', mode: 'major', id: 1 })
  .voicing()
  .s('piano')
```

Useful companion APIs:

```js
freeChordProgressions()
freeChordProgressionMeta({ root: 'A', mode: 'major' })
freeChordProgressionMidiUrl({ root: 'A', mode: 'major', id: 1 })
```

The helper should return a Strudel pattern of chord symbols, not raw MIDI. MIDI can remain available as downloadable/reference assets if the website needs it.

## Strudel-First Requirement

When the integration needs a technical choice, prefer existing Strudel elements before introducing new ones. This applies to:

- coding language and module format
- existing Strudel functions, helpers, controls, variables, and naming conventions
- existing package boundaries, especially `@strudel/tonal` for harmony-facing runtime behavior
- existing website and REPL components, editor state, and CodeMirror integration points
- existing data files, generated-file conventions, config files, scripts, and build/test commands

Only add a new abstraction, dependency, data format, config file, or UI pattern when the existing Strudel option is insufficient. If a new element is required, document why it cannot reuse the current Strudel structure.

## Native Integration Requirement

Any imported, adapted, generated, or newly developed code must be modified to comply with the guidelines and practices already visible in the Strudel codebase. The result should look and behave like a native Strudel component, not like an external project embedded inside Strudel.

This requirement applies to:

- file placement and package ownership
- module style, exports, naming, and function signatures
- use of Strudel pattern APIs and registered functions
- UI component structure, styling, state flow, and editor integration
- data shape, generated-file format, and configuration
- error handling, logging, tests, documentation, and examples

Before implementing each part, inspect the closest existing Strudel equivalent and follow that practice unless there is a concrete reason not to. If source material from Free-Chord-Progressions conflicts with Strudel conventions, adapt or redevelop it to match Strudel.

## UI Requirements

The website REPL should expose this integration from a foldable left panel.

Required interaction model:

1. Create or extend a left-side panel in Strudel that can be folded and unfolded.
2. Add a dedicated tab inside that panel for the Free-Chord-Progressions integration.
3. The tab should let the user browse or select a progression, then generate Strudel code for that selection.
4. The tab must include a `Push to code` button.
5. `Push to code` must insert the generated Strudel code into the currently edited Strudel code at the latest cursor position.

Insertion behavior should preserve the user's existing code. It should insert at the active editor selection/cursor when available, fall back to the last known cursor position for the active editor, and only append to the end of the current editor content if no cursor state can be recovered.

## Data Model

Generate a compact JSON or ESM catalog from the ZIP archives:

```js
{
  id: 'a-major-1',
  source: 'github-free-progressions',
  root: 'A',
  mode: 'major',
  family: 'diatonic',
  numerals: ['V', 'I', 'ii', 'vii_dim', 'V', 'I', 'I', 'IV'],
  chords: ['E', 'A', 'Bm', 'G#dim', 'E', 'A', 'A', 'D'],
  midiPath: 'free-chord-progressions/github-free-progressions/A/A Major/...',
  attribution: 'BenLeon2001/Free-Chord-Progressions'
}
```

Normalize special symbols during import:

- `vii deg` or malformed replacement characters should become a diminished token such as `vii_dim`.
- `ii deg` in minor-family modes should become diminished where appropriate.
- Spaces in modes should normalize to lowercase slugs, for example `harmonic-minor`.
- Chord spelling should prefer what `@tonaljs/tonal` and `@strudel/tonal` can parse.

Do not rely only on file names for the final musical result. Use the MIDI files as the source of truth when possible, then compare parsed MIDI notes against the file-name Roman numerals for validation.

## Implementation Plan

### Phase 1: Legal and Source Audit

1. Confirm whether `Free-Chord-Progressions` has an explicit license outside the repository.
2. If no formal license exists, either:
   - ask the author for a clear license grant compatible with Strudel's AGPL-3.0-or-later repository, or
   - keep the importer documented but do not vendor the dataset.
3. Add attribution text wherever the generated catalog or assets are shipped.

Deliverable:

```text
docs or source comment with attribution and license decision
```

### Phase 2: Importer Tooling

Add an import script under:

```text
tools/free-chord-progressions/import.mjs
```

Responsibilities:

1. Read one or more ZIP archives from an external source directory.
2. Enumerate `.mid` entries.
3. Parse metadata from paths and filenames.
4. Parse MIDI note events.
5. Convert each progression into chord symbols and/or validated Roman numerals.
6. Emit deterministic generated files.

Suggested generated outputs:

```text
packages/tonal/free-chord-progressions.generated.mjs
packages/tonal/free-chord-progressions.generated.json
website/public/free-chord-progressions/*.mid
```

Keep generated data sorted by source, root, mode, and id so diffs are stable.

Potential MIDI parser options:

- use an existing MIDI package if already acceptable for the repo
- add a narrowly scoped dev dependency for import tooling only
- write a minimal Standard MIDI File parser only if dependency policy blocks a package

### Phase 3: Tonal Runtime API

Add a new module:

```text
packages/tonal/free-chord-progressions.mjs
```

Export helpers from:

```text
packages/tonal/index.mjs
```

Candidate exports:

```js
freeChordProgressions
freeChordProgression
freeChordProgressionMeta
```

`freeChordProgression(...)` should return a pattern compatible with existing Strudel tonal functions:

```js
freeChordProgression('A major', 1).voicing()
```

Internally, this can map to:

```js
chord('<E A Bm G#dim E A A D>')
```

or the equivalent registered Strudel pattern constructor.

Avoid loading large binary MIDI data in `@strudel/tonal`. The runtime package should ship compact text metadata only.

### Phase 4: Website Integration

Add user-facing examples to:

```text
website/src/pages/learn/tonal.mdx
```

Recommended example:

```js
freeChordProgression('A major', 1)
  .layer(
    x => x.voicing().s('piano'),
    x => x.rootNotes(2).s('sawtooth').cutoff(700)
  )
```

Required browser UI:

```text
website/src/components/FreeChordProgressions/
```

The browser should support root, mode/family, and progression selection. It should live in a dedicated Free-Chord-Progressions tab inside the foldable left panel and generate Strudel code for the selected progression.

The tab must include a `Push to code` button that writes the generated Strudel code into the active REPL editor at the latest cursor position. Implement this through the existing CodeMirror editor state where possible, so insertion participates in normal undo/redo history and does not replace unrelated user code.

Keep the first version small: a dedicated left-panel tab with selectors, preview text, and `Push to code` is enough. Avoid a large browser UI until the data model and editor insertion path are stable.

### Phase 5: Tests

Add focused unit tests:

```text
packages/tonal/test/free-chord-progressions.test.mjs
```

Test cases:

1. Catalog lookup by root, mode, and id returns deterministic metadata.
2. Returned pattern produces expected chord values in the first cycle.
3. Invalid root/mode/id produces a useful error.
4. Diminished Roman numerals normalize into parseable chord symbols.
5. Generated catalog contains no duplicate ids.

Add importer tests if the importer remains in-repo:

```text
tools/free-chord-progressions/import.test.mjs
```

Test importer behavior against tiny fixture MIDI files instead of the full ZIP archive.

### Phase 6: Build and Validation

Run:

```sh
npm run format-check
npm run lint
npm run test
npm run build
```

If full monorepo validation is too slow, run at least:

```sh
cd packages/tonal && npm run test
cd ../.. && npm run jsdoc-json
```

Also manually verify the website example in the REPL.

## Risks and Open Decisions

### License Compatibility

The source README says the progressions are royalty free and no license is required, but that is not the same as a formal open-source license grant. This is the main blocker to vendoring generated data into an AGPL repository.

Decision needed: vendor the data only after clarifying permission, or keep the importer and require users to supply the ZIP archives locally.

### Dataset Size

The raw ZIP payload is not huge, but shipping all MIDI files in the runtime package would be unnecessary. Runtime should use compact generated chord-symbol data; MIDI files should be website-only or excluded initially.

### Musical Accuracy

Filename Roman numerals are useful, but some names contain encoding artifacts around diminished symbols. MIDI parsing should validate or override filename-derived chord assumptions.

### API Naming

`freeChordProgression` is clear but source-specific. A generic `chordProgression` API with a `free` collection is more extensible. Prefer source-specific naming for the first pass unless the repo already has a broader progression concept by implementation time.

## Minimal First Pull Request

1. Add this plan.
2. Add importer skeleton under `tools/free-chord-progressions/`.
3. Add a tiny hand-checked fixture catalog with 3-5 progressions, not the full dataset.
4. Add `packages/tonal/free-chord-progressions.mjs`.
5. Export the helper from `packages/tonal/index.mjs`.
6. Add tonal tests for lookup and pattern output.
7. Add the foldable left-panel tab UI with root/mode/progression selectors.
8. Add the `Push to code` insertion path for the active editor cursor position.
9. Add one docs example in `website/src/pages/learn/tonal.mdx`.

After license clarification, expand the generated catalog to the full source dataset.
