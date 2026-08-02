export const AUTO_STRUDEL_SOUND = "auto";

export const STRUDEL_SOUND_OPTIONS = [
  { value: AUTO_STRUDEL_SOUND, label: "Auto from tuning" },
  { value: "gm_acoustic_guitar_steel", label: "Acoustic guitar" },
  { value: "gm_electric_guitar_clean", label: "Electric guitar clean" },
  { value: "gm_electric_guitar_jazz", label: "Electric guitar jazz" },
  { value: "gm_acoustic_bass", label: "Acoustic bass" },
  { value: "gm_electric_bass_pick", label: "Electric bass pick" },
  { value: "gm_banjo", label: "Banjo" },
  { value: "gm_cello", label: "Cello" },
  { value: "gm_violin", label: "Violin" },
  { value: "gm_viola", label: "Viola" },
  { value: "sawtooth", label: "Sawtooth" },
  { value: "saw", label: "Saw" },
  { value: "supersaw", label: "Supersaw" },
  { value: "triangle", label: "Triangle" },
  { value: "square", label: "Square" },
  { value: "sine", label: "Sine" },
  { value: "white", label: "White noise" },
  { value: "pink", label: "Pink noise" },
  { value: "brown", label: "Brown noise" }
] as const;

export type StrudelSound = (typeof STRUDEL_SOUND_OPTIONS)[number]["value"];

export function isStrudelSound(value: string): value is StrudelSound {
  return STRUDEL_SOUND_OPTIONS.some((option) => option.value === value);
}

