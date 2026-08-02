# Visual Strudel Integration Example

This example documents the intended local integration path before the package is moved into `visual-strudel`.

## Current Local Import

From this sibling project, build first:

```sh
npm run build
```

Then run:

```sh
node examples/visual-strudel-local-import.mjs
```

The example imports from the built package output and prints generated Strudel code:

```js
import {
  createGtrCofModel,
  deriveGuitarDashboard,
  generateStrudelCode,
  update
} from "../dist/src/index.js";
```

## Future `visual-strudel` Workspace Import

After moving this package to:

```text
visual-strudel/packages/gtr-cof
```

rename the package to:

```text
@strudel/gtr-cof
```

Then consumers inside `visual-strudel` should import:

```js
import {
  createGtrCofModel,
  deriveGuitarDashboard,
  generateStrudelCode
} from "@strudel/gtr-cof";
```

## Generated Code Flow

The package should not evaluate Strudel code directly in core modules. It should generate code and let `visual-strudel` decide how to evaluate it.

Example:

```js
const model = createGtrCofModel();
const dashboard = deriveGuitarDashboard(model);
const generated = generateStrudelCode(dashboard, "dashboard");

// Inside visual-strudel, pass this string to the REPL/evaluation layer.
await evaluate(generated.code);
```

The generated code includes a Strudel sound. In `auto` mode it is tuning-derived: standard guitar emits `gm_acoustic_guitar_steel`, while bass tunings emit `gm_acoustic_bass`. The GUI can override auto mode with common Strudel synth names such as `sawtooth`, `saw`, `supersaw`, `triangle`, and `white`.

The local `visual-strudel/packages/web/web.mjs` module exports `evaluate`, and the REPL packages already own playback/evaluation concerns. The `@strudel/gtr-cof` package should remain responsible only for dashboard state, view models, and generated Strudel code.
