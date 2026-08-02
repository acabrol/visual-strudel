import { DEFAULT_STATE, type GuitarDashboardState, validateState } from "../core/state.ts";

export const STORAGE_KEY = "app_state";

const FIELD_CODECS = {
  tonicChromaticIndex: "number",
  tonicNaturalChromaticIndex: "number",
  selectedChordChromaticIndex: "nullable-number",
  selectedChordDegrees: "number-array",
  toggledNoteMask: "number",
  scaleFamilyIndex: "number",
  modeIndex: "number",
  midiToggledNoteMask: "number",
  isLeftHanded: "boolean",
  isNutFlipped: "boolean",
  fretboardLabelType: "string",
  circleStartsAtC: "boolean",
  tuningIndex: "number",
  modalState: "string",
  soundEnabled: "boolean",
  strudelSound: "string",
  theme: "string"
} as const satisfies Record<keyof GuitarDashboardState, string>;

export function encodeStateToQuery(state: GuitarDashboardState, defaults: GuitarDashboardState = DEFAULT_STATE): string {
  const params = new URLSearchParams();

  for (const key of Object.keys(FIELD_CODECS) as Array<keyof GuitarDashboardState>) {
    if (JSON.stringify(state[key]) === JSON.stringify(defaults[key])) {
      continue;
    }

    const value = state[key];
    params.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }

  return params.toString();
}

export function decodeStateFromQuery(query: string, base: GuitarDashboardState = DEFAULT_STATE): GuitarDashboardState {
  const params = new URLSearchParams(query.startsWith("?") ? query.slice(1) : query);
  const next: Partial<GuitarDashboardState> = {};

  for (const key of Object.keys(FIELD_CODECS) as Array<keyof GuitarDashboardState>) {
    const rawValue = params.get(key);
    if (rawValue === null) {
      continue;
    }

    Object.assign(next, { [key]: decodeValue(FIELD_CODECS[key], rawValue) });
  }

  return validateState({ ...base, ...next });
}

export function encodeStateForStorage(state: GuitarDashboardState): string {
  return JSON.stringify(validateState(state));
}

export function decodeStateFromStorage(value: string | null, fallback: GuitarDashboardState = DEFAULT_STATE): GuitarDashboardState {
  if (value === null || value === "") {
    return fallback;
  }

  try {
    const parsed = JSON.parse(value) as Partial<GuitarDashboardState>;
    return validateState({ ...fallback, ...parsed });
  } catch {
    return fallback;
  }
}

function decodeValue(codec: string, value: string): unknown {
  switch (codec) {
    case "number":
      return Number.parseInt(value, 10);
    case "nullable-number":
      return value === "null" ? null : Number.parseInt(value, 10);
    case "number-array":
      return value === "" ? [] : value.split(",").map((item) => Number.parseInt(item, 10));
    case "boolean":
      return value === "true";
    case "string":
      return value;
    default:
      throw new Error(`Unknown state codec: ${codec}`);
  }
}
