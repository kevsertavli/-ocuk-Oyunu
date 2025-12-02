export enum GameState {
  MENU = 'MENU',
  SYMBOL_GAME = 'SYMBOL_GAME',
  MEMORY_GAME = 'MEMORY_GAME',
  PUZZLE_GAME = 'PUZZLE_GAME',
  DRAWING_GAME = 'DRAWING_GAME',
}

export interface MascotMessage {
  text: string;
  emotion: 'happy' | 'neutral' | 'excited';
}

export type SpeakFunction = (text: string, onStart?: () => void, onEnd?: () => void) => void;