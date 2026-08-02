import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createGtrCofModel,
  createNoteSpec,
  deriveGuitarDashboard,
  generateStrudelCode,
  getScaleFamily,
  getStrudelScaleMapping,
  getStrudelSoundForTuning,
  getUnsupportedStrudelScaleMappings,
  update
} from "../src/index.ts";

describe("Strudel code generation", () => {
  it("maps GUI tonic, scale family, and mode to a Strudel scale expression", () => {
    const dashboard = deriveGuitarDashboard(createGtrCofModel());
    assert.deepEqual(getStrudelScaleMapping(dashboard), {
      tonic: "C",
      scaleName: "major",
      scaleExpression: "C:major",
      status: "exact"
    });
  });

  it("maps Unicode accidentals to Strudel/Tonal note names", () => {
    const dashboard = deriveGuitarDashboard(
      createGtrCofModel({
        tonicChromaticIndex: 1,
        tonicNaturalChromaticIndex: 0
      })
    );

    assert.equal(getStrudelScaleMapping(dashboard).scaleExpression, "A#:major");
  });

  it("generates code for the current scale", () => {
    const dashboard = deriveGuitarDashboard(createGtrCofModel());
    assert.equal(
      generateStrudelCode(dashboard, "scale").code,
      'note("0 1 2 3 4 5 6").scale("C:major").s("gm_acoustic_guitar_steel")'
    );
  });

  it("generates code for the selected chord", () => {
    const dashboard = deriveGuitarDashboard(update(createGtrCofModel(), { id: "ChordChanged", chordIndex: 3 }));
    assert.equal(
      generateStrudelCode(dashboard, "selected-chord").code,
      'note("0,2,4").scale("C:major").s("gm_acoustic_guitar_steel")'
    );
  });

  it("generates code for manually toggled notes", () => {
    const cMajor = createGtrCofModel();
    const toggledC = update(cMajor, { id: "Toggle", index: 3 });
    const toggledE = update(toggledC, { id: "Toggle", index: 7 });
    const dashboard = deriveGuitarDashboard(toggledE);

    assert.equal(generateStrudelCode(dashboard, "toggled-notes").code, 'note("C4 E4").s("gm_acoustic_guitar_steel")');
  });

  it("generates a combined dashboard pattern with sound defaults", () => {
    const dashboard = deriveGuitarDashboard(createGtrCofModel());
    const generated = generateStrudelCode(dashboard);
    assert.equal(generated.sound, "gm_acoustic_guitar_steel");
    assert.equal(
      generated.code,
      [
        "// diatonic / Major / Ionian",
        "// tuning: Guitar Standard / sound: gm_acoustic_guitar_steel",
        "stack(",
        '  note("0 1 2 3 4 5 6").scale("C:major").s("gm_acoustic_guitar_steel"),',
        '  note("0,2,4").scale("C:major").s("gm_acoustic_guitar_steel").slow(2),',
        '  note("C4 D4 E4 F4 G4 A4 B4").s("gm_acoustic_guitar_steel").fast(2)',
        ")"
      ].join("\n")
    );
  });

  it("derives Strudel sound from the selected tuning", () => {
    assert.equal(getStrudelSoundForTuning(deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 0 }))), "gm_acoustic_guitar_steel");
    assert.equal(getStrudelSoundForTuning(deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 15 }))), "gm_acoustic_bass");
    assert.equal(getStrudelSoundForTuning(deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 21 }))), "gm_banjo");
    assert.equal(getStrudelSoundForTuning(deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 24 }))), "gm_cello");
    assert.equal(getStrudelSoundForTuning(deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 25 }))), "gm_violin");
    assert.equal(getStrudelSoundForTuning(deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 26 }))), "gm_viola");
  });

  it("uses the selected Strudel synth override instead of auto tuning sound", () => {
    for (const sound of ["sawtooth", "saw", "supersaw", "triangle", "white"] as const) {
      const dashboard = deriveGuitarDashboard(createGtrCofModel({ tuningIndex: 15, strudelSound: sound }));
      assert.equal(getStrudelSoundForTuning(dashboard), sound);
      assert.match(generateStrudelCode(dashboard, "scale").code, new RegExp(`\\.s\\("${sound}"\\)$`));
    }
  });

  it("documents approximate or unsupported mappings", () => {
    const family = getScaleFamily(2);
    const model = update(createGtrCofModel(), { id: "ScaleFamilyChange", scaleFamily: family });
    const dashboard = deriveGuitarDashboard(model);
    const mapping = getStrudelScaleMapping(dashboard);

    assert.equal(mapping.scaleExpression, "C:melodic:minor");
    assert.equal(mapping.status, "approximate");
    assert.ok(getUnsupportedStrudelScaleMappings().length > 0);
  });

  it("accepts generated code after tonic changes", () => {
    const model = update(createGtrCofModel(), { id: "TonicChanged", noteSpec: createNoteSpec(8, 8) });
    const dashboard = deriveGuitarDashboard(model);

    assert.equal(
      generateStrudelCode(dashboard, "scale").code,
      'note("0 1 2 3 4 5 6").scale("F:major").s("gm_acoustic_guitar_steel")'
    );
  });
});
