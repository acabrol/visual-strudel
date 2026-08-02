# gtr-cof Integration Plan

This document describes the steps to integrate [`gtr-cof-strudel`](https://github.com/acabrol/gtr-cof-strudel) into [`visual-strudel`](https://github.com/acabrol/visual-strudel) as a foldable left-pane tab that can generate Strudel code from a guitar dashboard and push that code into the main Strudel editor.

Reference projects:

- Original guitar dashboard: <https://github.com/mikehadlow/gtr-cof>
- Recode package: <https://github.com/acabrol/gtr-cof-strudel>
- Target app: <https://github.com/acabrol/visual-strudel>

## Goals

- Add a dedicated `gtr-cof` tab inside the existing foldable REPL side panel.
- Reuse `visual-strudel` package structure, settings, React components, styles, and editor context.
- Move or vendor `gtr-cof-strudel` as a workspace package under `packages/gtr-cof`.
- Generate Strudel code from GUI parameters: tonic, scale family, mode, tuning, selected chord, toggled notes, and Strudel sound.
- Add a `Push code` button that writes the generated gtr-cof Strudel code into the current main editor buffer.
- Keep guitar-dashboard domain logic isolated from `visual-strudel` playback/evaluation logic.

## Current Visual Strudel Structure

Relevant files:

- `pnpm-workspace.yaml`: already includes `packages/*`, so `packages/gtr-cof` will be picked up automatically.
- `website/src/repl/components/panel/Panel.jsx`: owns the right/bottom foldable panel, tab names, and tab content routing.
- `website/src/repl/useReplContext.jsx`: exposes `context.editorRef`; the active editor supports `editorRef.current.setCode(code)` and `editorRef.current.code`.
- `website/src/repl/components/ReplEditor.jsx`: renders the editor plus `RightPanel` or `BottomPanel`.
- `website/src/settings.mjs`: stores persistent UI state with `nanostores`.
- Existing panel tabs live in `website/src/repl/components/panel/*Tab.jsx`.

## Package Integration

1. Copy `gtr-cof-strudel` into:

   ```text
   visual-strudel/packages/gtr-cof
   ```

2. Rename the package in `packages/gtr-cof/package.json`:

   ```json
   {
     "name": "@strudel/gtr-cof"
   }
   ```

3. Keep the package library-first:

   - `src/core/*`: pure music theory, state, tunings, and Strudel sound options.
   - `src/app/*`: model creation, messages, and pure updates.
   - `src/view-models/*`: renderer-independent view models.
   - `src/adapters/strudel-code.ts`: generated Strudel code strings.

4. Avoid importing website or REPL code from `@strudel/gtr-cof`.

5. Run:

   ```sh
   pnpm install
   pnpm --filter @strudel/gtr-cof build
   pnpm --filter @strudel/gtr-cof test
   ```

## Left Pane Tab

The existing foldable panel is implemented by `Panel.jsx`. It can appear on the right or bottom depending on settings, but the integration should treat it as the side panel. If a true left placement is desired later, add a new `panelPosition: 'left'` mode after the tab is working.

### Add Tab Name

In `website/src/repl/components/panel/Panel.jsx`, add:

```js
import { GtrCofTab } from './GtrCofTab';
```

Extend `tabNames`:

```js
const tabNames = {
  welcome: 'intro',
  patterns: 'patterns',
  sounds: 'sounds',
  gtrCof: 'gtr-cof',
  reference: 'reference',
  export: 'export',
  console: 'console',
  settings: 'settings',
};
```

Route content:

```js
function PanelContent({ context, tab }) {
  useLogger();
  switch (tab) {
    case tabNames.gtrCof:
      return <GtrCofTab context={context} />;
    // existing cases...
  }
}
```

### Add Tab Component

Create:

```text
website/src/repl/components/panel/GtrCofTab.jsx
```

Responsibilities:

- Own local React state for the gtr-cof model.
- Render controls using `@strudel/gtr-cof` view models.
- Display generated Strudel code.
- Provide `Copy` and `Push code` buttons.
- Use existing visual-strudel panel styling conventions: Tailwind utility classes, `text-foreground`, `bg-background`, `bg-lineHighlight`, `border-muted`, restrained panel density.

## Push Code Button

The `Push code` button should write the currently generated gtr-cof code into the main editor.

Use the editor instance from `context.editorRef`.

Recommended helper inside `GtrCofTab.jsx`:

```js
function pushGeneratedCode(context, generatedCode, mode = 'replace') {
  const editor = context.editorRef.current;
  if (!editor) return;

  const current = editor.code ?? '';
  const next =
    mode === 'append' && current.trim()
      ? `${current.trimEnd()}\n\n${generatedCode}`
      : generatedCode;

  editor.setCode(next);
}
```

Start with `replace` as the default because it is predictable. Add an append/replace segmented control later if needed.

After pushing code, do not auto-evaluate by default. The existing REPL already has the `update` button and keyboard shortcuts, and avoiding auto-evaluation prevents surprising audio output.

## Generated Code Flow

Use the package generator:

```js
import {
  createGtrCofModel,
  deriveGuitarDashboard,
  generateStrudelCode,
  update,
} from '@strudel/gtr-cof';

const dashboard = deriveGuitarDashboard(model);
const generated = generateStrudelCode(dashboard, target);
```

Supported targets:

- `dashboard`: combined `stack(...)` pattern.
- `scale`: current scale pattern.
- `selected-chord`: selected circle chord pattern.
- `toggled-notes`: manually toggled fretboard notes.

The generator should keep using visual-strudel-compatible code:

```js
note("0 1 2 3 4 5 6").scale("C:major").s("gm_acoustic_guitar_steel")
```

or, with GUI synth override:

```js
note("0 1 2 3 4 5 6").scale("C:major").s("supersaw")
```

## GUI Controls In The Tab

Initial controls:

- Tonic
- Scale family
- Mode
- Tuning
- Strudel sound
- Fretboard label mode
- Left handed
- Flip nut
- Generated-code target

Interactive displays:

- Circle of fifths cells for chord selection.
- Fretboard note buttons for toggled notes.
- Generated Strudel code preview.

Actions:

- `Copy`: copy generated code to clipboard.
- `Push code`: write generated code to the main editor.

## Use Visual Strudel Practices

Use existing dependencies and conventions:

- React components in `website/src/repl/components/panel`.
- Existing panel `context` instead of global editor lookup.
- Existing `@src/cx.mjs` helper for conditional classes.
- Existing `settings.mjs` only for persistent visual-strudel settings. Keep transient gtr-cof state inside the tab first.
- Existing Strudel libraries for generated code: `note`, `.scale(...)`, `.s(...)`, `stack(...)`.
- Existing package workspace conventions under `packages/*`.
- Existing scripts through root `pnpm` commands.

Avoid:

- Direct audio playback from `@strudel/gtr-cof`.
- Direct imports from `website` into `packages/gtr-cof`.
- Hand-rolled Strudel evaluation in the gtr-cof package.
- New UI framework or styling system.
- Auto-running generated code on every dashboard change.

## Suggested File Changes

Package:

- `packages/gtr-cof/package.json`
- `packages/gtr-cof/src/**`
- `packages/gtr-cof/test/**`

Website:

- `website/src/repl/components/panel/Panel.jsx`
- `website/src/repl/components/panel/GtrCofTab.jsx`

Optional later:

- `website/src/settings.mjs`: persist gtr-cof tab defaults if requested.
- `website/src/repl/components/panel/GtrCofTab.test.jsx`: add component tests if the repo has an established browser test setup.
- `website/src/pages/learn/tonal.mdx` or docs pages: document the feature after it is stable.

## Implementation Steps

1. Copy `gtr-cof-strudel` to `packages/gtr-cof`.
2. Rename package to `@strudel/gtr-cof`.
3. Remove standalone-only files from the package if they are not needed inside visual-strudel:
   - `public/`
   - `scripts/serve.mjs`
   - standalone dev entrypoints
4. Keep tests for core, app, view models, codecs, and Strudel code generation.
5. Add `GtrCofTab.jsx`.
6. Add `gtr-cof` to `tabNames`.
7. Add `PanelContent` routing.
8. Render controls and generated code from `@strudel/gtr-cof`.
9. Implement `Push code` with `context.editorRef.current.setCode(nextCode)`.
10. Run package checks:

    ```sh
    pnpm --filter @strudel/gtr-cof test
    pnpm --filter @strudel/gtr-cof build
    ```

11. Run visual-strudel checks:

    ```sh
    pnpm install
    npm run test
    npm run build
    ```

12. Test manually in the REPL:
    - open panel
    - select `gtr-cof`
    - change tonic/scale/mode/tuning/sound
    - select a circle chord
    - toggle fretboard notes
    - push generated code
    - press `update` in the main REPL

## Acceptance Criteria

- `gtr-cof` appears as a foldable panel tab.
- The tab works in both right-panel and bottom-panel modes.
- Generated code changes when tonic, scale, mode, tuning, sound, chord, or toggled notes change.
- `Push code` updates the main editor buffer.
- Existing REPL playback/evaluation remains controlled by visual-strudel.
- `@strudel/gtr-cof` has no dependency on website internals.
- Tests and build pass.

## Current Integration Status

Started on branch `gtr-cof_integration`.

Done:

- Added `packages/gtr-cof` as workspace package `@strudel/gtr-cof`.
- Kept the package library-first with core, app, view-model, codec, and Strudel code-generation modules.
- Removed the standalone DOM entrypoint from the integrated package copy.
- Added `@strudel/gtr-cof` to `website/package.json`.
- Added `website/src/repl/components/panel/GtrCofTab.jsx`.
- Registered the `gtr-cof` panel tab in `website/src/repl/components/panel/Panel.jsx`.
- Implemented generated-code preview, copy, replace/append mode, and `Push code` through `context.editorRef.current.setCode(...)`.
- Added contextual usage and color help inside a collapsible block in the tab.

Validated:

- `npm test` in `packages/gtr-cof`: 38 tests passing.

Still to validate after a complete workspace install:

- `pnpm --filter @strudel/gtr-cof build`
- visual-strudel website dev server startup
- manual REPL workflow: open panel, use `gtr-cof`, push generated code, press `update`

Blocked in this environment:

- `pnpm --filter @strudel/gtr-cof build` triggered a workspace `pnpm install` and stalled during package linking. The command was interrupted before `astro`/`vite` executables were linked, so the integrated website dev server cannot be launched yet from the partial install.
