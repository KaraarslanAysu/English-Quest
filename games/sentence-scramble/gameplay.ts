import type { SentenceQuestion } from "../../lib/sentence-scramble";

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function shuffleWords(words: readonly string[], random = Math.random): string[] {
  return shuffle(words, random);
}

export function sentenceKey(question: SentenceQuestion): string {
  return question.answer.join(" ").toLowerCase().replace(/[.!?]$/, "");
}

export function selectSoloQuestions(
  eligible: readonly SentenceQuestion[],
  previous: readonly string[],
  random = Math.random,
): SentenceQuestion[] {
  const unique = [...new Map(eligible.map(question => [sentenceKey(question), question])).values()];
  const count = 3;
  const seen = new Set(previous);
  const fresh = shuffle(unique.filter(question => !seen.has(sentenceKey(question))), random);
  const repeats = shuffle(unique.filter(question => seen.has(sentenceKey(question))), random);
  const round = shuffle([...fresh, ...repeats].slice(0, count), random);

  // When a sentence must repeat, avoid showing the same opening challenge.
  if (round.length > 1 && sentenceKey(round[0]) === previous[0]) {
    const index = 1 + Math.floor(random() * (round.length - 1));
    [round[0], round[index]] = [round[index], round[0]];
  }
  return round;
}

export function evaluateSentence(selectedWords: readonly string[], answer: readonly string[]): "incomplete" | "correct" | "incorrect" {
  if (selectedWords.length !== answer.length) return "incomplete";
  const normalize = (words: readonly string[]) => words.join(" ").toLowerCase().replace(/[.!?]$/, "");
  return normalize(selectedWords) === normalize(answer) ? "correct" : "incorrect";
}
