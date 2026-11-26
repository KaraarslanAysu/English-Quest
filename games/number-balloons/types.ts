
export type Difficulty = "easy" | "medium" | "hard";

export type Balloon = {
  id: number;
  number: number;
  left: number;
  duration: number;
  colorIndex: number;
  isTarget: boolean;
};
