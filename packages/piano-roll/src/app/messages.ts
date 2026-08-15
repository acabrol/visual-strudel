import type { PianoRollNote } from '../core/model.ts';
import type { ChordQuality, SelectMode } from '../core/operations.ts';

export type PianoRollMessage =
  | { readonly id: 'NoteAdded'; readonly note: string; readonly start: number; readonly length?: number }
  | {
      readonly id: 'ChordAdded';
      readonly note: string;
      readonly start: number;
      readonly length?: number;
      readonly quality?: ChordQuality;
    }
  | { readonly id: 'NoteUpdated'; readonly noteId: number; readonly patch: Partial<Omit<PianoRollNote, 'id'>> }
  | { readonly id: 'NoteSelected'; readonly noteId: number; readonly mode?: SelectMode }
  | { readonly id: 'SelectionCleared' }
  | { readonly id: 'SelectedNotesDeleted' }
  | { readonly id: 'NoteDeleted'; readonly noteId: number }
  | { readonly id: 'NotesCleared' }
  | { readonly id: 'DemoLoaded' }
  | { readonly id: 'LengthChanged'; readonly length: number }
  | { readonly id: 'RangeChanged'; readonly rangeBottom: string; readonly rangeTop: string }
  | { readonly id: 'ZoomChanged'; readonly zoomX: number; readonly zoomY: number }
  | { readonly id: 'SoundChanged'; readonly sound: string };
