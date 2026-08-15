import type { RhythmCycleModel, RhythmTrack } from '../core/model.ts';
import { hasActiveSteps } from '../core/operations.ts';

export type StrudelCodeTarget = 'stack' | 'selected-track' | 'struct';

export type StrudelCodeOptions = {
  readonly selectedTrackIndex?: number;
  readonly includeEmptyTracks?: boolean;
};

export type StrudelGeneratedCode = {
  readonly target: StrudelCodeTarget;
  readonly title: string;
  readonly code: string;
  readonly activeTrackCount: number;
};

export function generateStrudelCode(
  model: RhythmCycleModel,
  target: StrudelCodeTarget = 'stack',
  options: StrudelCodeOptions = {},
): StrudelGeneratedCode {
  const tracks = model.tracks.filter(
    (track, index) => options.includeEmptyTracks || hasActiveSteps(track) || index === options.selectedTrackIndex,
  );
  const activeTrackCount = model.tracks.filter(hasActiveSteps).length;

  switch (target) {
    case 'selected-track': {
      const track = model.tracks[options.selectedTrackIndex ?? 0] ?? model.tracks[0];
      return {
        target,
        title: track ? `${track.label} Pattern` : 'Selected Track Pattern',
        activeTrackCount,
        code: withTempo(model, track ? trackToStrudelCode(track) : silentPattern()),
      };
    }
    case 'struct': {
      const source = tracks.length > 0 ? tracks : model.tracks.slice(0, 1);
      return {
        target,
        title: 'Structured Rhythm Pattern',
        activeTrackCount,
        code: withTempo(model, stackLines(source.map((track) => trackToStructCode(track)))),
      };
    }
    case 'stack':
      return {
        target,
        title: 'Rhythm Stack',
        activeTrackCount,
        code: withTempo(model, tracks.length > 0 ? stackLines(tracks.map(trackToStrudelCode)) : silentPattern()),
      };
    default: {
      const exhaustive: never = target;
      return exhaustive;
    }
  }
}

export function trackToStrudelCode(track: RhythmTrack): string {
  return `s("${stepsToMiniNotation(track)}")`;
}

export function trackToStructCode(track: RhythmTrack): string {
  return `s("${escapeMiniToken(track.sound)}").struct("${stepsToStructNotation(track)}")`;
}

export function stepsToMiniNotation(track: RhythmTrack): string {
  return track.steps.map((step) => (step ? escapeMiniToken(track.sound) : '~')).join(' ');
}

export function stepsToStructNotation(track: RhythmTrack): string {
  return track.steps.map((step) => (step ? 'x' : '~')).join(' ');
}

function withTempo(model: RhythmCycleModel, code: string): string {
  return [`setcps(${model.tempoMpm} / 60)`, '', code].join('\n');
}

function stackLines(lines: readonly string[]): string {
  if (lines.length === 1) {
    return lines[0];
  }
  return ['stack(', ...lines.map((line, index) => `  ${line}${index < lines.length - 1 ? ',' : ''}`), ')'].join('\n');
}

function silentPattern(): string {
  return 's("~")';
}

function escapeMiniToken(token: string): string {
  return token.replaceAll('\\', '\\\\').replaceAll('"', '\\"').trim() || '~';
}
