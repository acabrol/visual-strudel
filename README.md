# strudel

Live coding patterns on the web


- Try it here: <https://strudel.cc>
- Docs: <https://strudel.cc/learn>
- Source: https://codeberg.org/uzu/strudel/
  * Along with many other live coding projects, we have moved from Microsoft's Github platform to Codeberg for ethical reasons. **Please don't fork the project back to github**.
- Technical Blog Post: <https://loophole-letters.vercel.app/strudel>
- 1 Year of Strudel Blog Post: <https://loophole-letters.vercel.app/strudel1year>
- 2 Years of Strudel Blog Post: <https://strudel.cc/blog/#year-2>


## Running Locally

After cloning the project, you can run the REPL locally:

1. Install [Node.js](https://nodejs.org/) 18 or newer
2. Install [pnpm](https://pnpm.io/installation)
3. Install dependencies by running the following command:
   ```bash
   pnpm i
   ```
4. Run the development server:
   ```bash
   pnpm dev
   ```

## Using Strudel In Your Project

This project is organized into many [packages](./packages), which are also available on [npm](https://www.npmjs.com/search?q=%40strudel).

Read more about how to use these in your own project [here](https://strudel.cc/technical-manual/project-start).

You will need to abide by the terms of the [GNU Affero Public Licence v3](LICENSE). As such, Strudel code can only be shared within free/open source projects under the same license -- see the license for details.

Licensing info for the default sound banks can be found over on the [dough-samples](https://github.com/felixroos/dough-samples/blob/main/README.md) repository.

## Visual Integrations

This fork includes three visual composition panels in the REPL side panel. Each panel keeps its domain logic in a workspace package under `packages/*`, renders a React tab in `website/src/repl/components/panel`, previews generated Strudel code, and can push that code into the main editor.

- `gtr`: guitar circle-of-fifths and fretboard theory tools from [`gtr-cof`](https://github.com/mikehadlow/gtr-cof), via the Strudel-oriented rewrite [`gtr-cof-strudel`](https://github.com/acabrol/gtr-cof-strudel). Integrated package: [`@strudel/gtr-cof`](./packages/gtr-cof).
- `rythm`: circular rhythm editor adapted from [`rhythm-circle`](https://gitlab.com/mathemusique/rhythm-circle). Integrated package: [`@strudel/rhythm-cycle`](./packages/rhythm-cycle).
- `piano`: editable piano-roll composer based on [`vue-piano-roll-demo`](https://github.com/howardah/vue-piano-roll-demo) and the [`vue-piano-roll`](https://github.com/howardah/vue-piano-roll) component model. Integrated package: [`@strudel/piano-roll`](./packages/piano-roll).

Implementation details, package boundaries, generated-code contracts, and validation commands are documented in [`INTEGRATIONS.md`](./INTEGRATIONS.md).

## Contributing

There are many ways to contribute to this project! See [contribution guide](./CONTRIBUTING.md). You can find the full list of contributors [here](https://codeberg.org/uzu/strudel/activity/contributors).

## Community

There is a #strudel channel on the TidalCycles discord: <https://discord.com/invite/HGEdXmRkzT>

You can also ask questions and find related discussions on the tidal club forum: <https://club.tidalcycles.org/>

The discord and forum is shared with the haskell (tidal) and python (vortex) siblings of this project.

We also have a mastodon account: <a rel="me" href="https://social.toplap.org/@strudel">social.toplap.org/@strudel</a>
