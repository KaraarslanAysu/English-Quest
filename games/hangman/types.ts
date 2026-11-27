
export type Difficulty = "easy" | "medium" | "hard";

export type GameMode = "teacher" | "solo";

export interface WordEntry {
  word: string;
  clue: string;
  meaning: string;
  example: string;
  difficulty: Difficulty;
}

export interface GameSettings {
  mode: GameMode;
  difficulty: Difficulty;
  customWord?: string;
  customClue?: string;
}

export type GameStatus = "playing" | "won" | "lost";
