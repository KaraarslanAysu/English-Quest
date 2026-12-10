export function shuffleWords(words: readonly string[], random = Math.random): string[] {
  const shuffled = [...words];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function evaluateSentence(selectedWords: readonly string[], answer: readonly string[]): "incomplete" | "correct" | "incorrect" {
  if (selectedWords.length !== answer.length) return "incomplete";
  const normalize = (words: readonly string[]) => words.join(" ").toLowerCase().replace(/[.!?]$/, "");
  return normalize(selectedWords) === normalize(answer) ? "correct" : "incorrect";
}
