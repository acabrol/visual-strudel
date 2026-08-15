export type RhythmCycleMessage =
  | { readonly id: 'TempoChanged'; readonly tempoMpm: number }
  | { readonly id: 'TrackSoundChanged'; readonly trackIndex: number; readonly sound: string }
  | { readonly id: 'TrackSubdivisionsChanged'; readonly trackIndex: number; readonly subdivisions: number }
  | { readonly id: 'StepToggled'; readonly trackIndex: number; readonly stepIndex: number }
  | { readonly id: 'PresetToggled'; readonly trackIndex: number; readonly presetId: string }
  | { readonly id: 'PresetLoaded'; readonly trackIndex: number; readonly presetId: string }
  | { readonly id: 'TrackReset'; readonly trackIndex: number }
  | { readonly id: 'AllReset' }
  | { readonly id: 'TrackRotatedClockwise'; readonly trackIndex: number }
  | { readonly id: 'TrackRotatedCounterclockwise'; readonly trackIndex: number };
