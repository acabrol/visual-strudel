# @strudel/gtr-cof

Fresh TypeScript rewrite of [`gtr-cof`](https://github.com/mikehadlow/gtr-cof), prepared as a library-first project for integration with [`visual-strudel`](https://github.com/acabrol/visual-strudel).

This project is a complete recode of the original `gtr-cof` guitar dashboard so it can become a clean Strudel-oriented package and later be integrated into `visual-strudel`.

The intent is to rebuild the guitar dashboard rather than port the current implementation file by file. The old project remains the behavioural reference while this project rebuilds the model with clearer domain boundaries, pure core functions, renderer-independent view models, Strudel code generation, and adapters for UI, persistence, sound, MIDI, and Strudel integration.

## Related Projects

- Original guitar dashboard: <https://github.com/mikehadlow/gtr-cof>
- Target Strudel integration project: <https://github.com/acabrol/visual-strudel>

## Goals

- Keep music theory and fretboard generation pure, deterministic, and easy to test.
- Separate rendering from domain state.
- Avoid mutable global helpers in the theory engine.
- Preserve the current `gtr-cof` behaviours through characterization tests.
- Expose a stable package API that can be moved into `visual-strudel/packages`.
- Add Strudel-facing adapters only after the core model is verified.

## Proposed Integration Shape

This folder starts as a sibling project:

```text
repositories/
  gtr-cof/
  gtr-cof-strudel/
  visual-strudel/
```

When the public API is stable, the project can be moved or copied into:

```text
visual-strudel/packages/gtr-cof/
```

and added to `visual-strudel/pnpm-workspace.yaml` through the existing `packages/*` workspace pattern.

## Layout

```text
src/
  core/          Pure music theory, fretboard, chords, and state derivation.
  app/           Elm-style update/init orchestration with no DOM dependency.
  adapters/      Integration edges: DOM/SVG, storage, MIDI, sound, Strudel.
  index.ts       Public package API.
test/
  characterization/  Fixtures and parity tests against current gtr-cof behaviour.
docs/
  migration.md       Rewrite and integration checklist.
```

## First Milestones

1. Characterize the current `gtr-cof` output for notes, intervals, scales, chords, circle order, tunings, and query/local-storage state.
2. Rebuild the core model with immutable helpers.
3. Add a renderer-independent view model for circle of fifths and fretboard displays.
4. Add DOM/SVG adapter parity.
5. Add optional Strudel adapter package surface.
6. Move into `visual-strudel/packages/gtr-cof` once tests are passing.

## Commands

The project is scaffolded but dependencies are intentionally minimal until the first implementation pass.

```sh
npm install --no-bin-links
npm run typecheck
npm test
npm run dev
```
