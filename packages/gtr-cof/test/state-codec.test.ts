import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  decodeStateFromQuery,
  decodeStateFromStorage,
  DEFAULT_STATE,
  encodeStateForStorage,
  encodeStateToQuery
} from "../src/index.ts";

describe("state codecs", () => {
  it("encodes only values that differ from defaults", () => {
    assert.equal(
      encodeStateToQuery({
        ...DEFAULT_STATE,
        tonicChromaticIndex: 0,
        tonicNaturalChromaticIndex: 0,
        selectedChordDegrees: [0, 2, 4, 6],
        strudelSound: "sawtooth",
        theme: "dark"
      }),
      "tonicChromaticIndex=0&tonicNaturalChromaticIndex=0&selectedChordDegrees=0%2C2%2C4%2C6&strudelSound=sawtooth&theme=dark"
    );
  });

  it("decodes query state", () => {
    const state = decodeStateFromQuery(
      "?tonicChromaticIndex=0&tonicNaturalChromaticIndex=0&selectedChordChromaticIndex=7&selectedChordDegrees=0,2,4,6&soundEnabled=false&strudelSound=white"
    );

    assert.equal(state.tonicChromaticIndex, 0);
    assert.equal(state.selectedChordChromaticIndex, 7);
    assert.deepEqual(state.selectedChordDegrees, [0, 2, 4, 6]);
    assert.equal(state.soundEnabled, false);
    assert.equal(state.strudelSound, "white");
  });

  it("round trips storage JSON", () => {
    const stored = encodeStateForStorage({ ...DEFAULT_STATE, strudelSound: "triangle", theme: "dark" });
    const state = decodeStateFromStorage(stored);
    assert.equal(state.theme, "dark");
    assert.equal(state.strudelSound, "triangle");
  });

  it("falls back on invalid storage JSON", () => {
    assert.equal(decodeStateFromStorage("{").theme, DEFAULT_STATE.theme);
  });
});
