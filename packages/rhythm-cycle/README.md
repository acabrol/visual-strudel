# @strudel/rhythm-cycle

Circular rhythm model and Strudel code generator for the visual-strudel REPL panel.

This package adapts behavior and preset data from the GPL-3.0 `rhythm-circle` project in `/home/kalden/projects/rhythm-circle`. It intentionally keeps the reusable package free of Vue, React, browser globals, TinySynth, JZZ playback, and visual-strudel website internals.

The website integration should import the pure model, view models, operations, and Strudel generator, then push generated code into the REPL editor.
