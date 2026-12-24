import type { SentenceQuestion } from "../../lib/sentence-scramble";

const soloLevels = {
  easy: { label: "Easy", hint: "Find the subject, then put the verb after it." },
  medium: { label: "Medium", hint: "Build the main clause, then place the detail that completes it." },
  hard: { label: "Hard", hint: "Look for punctuation and linking words to see how the clauses fit together." },
} as const;
export type SoloDifficulty = keyof typeof soloLevels;
const soloRoundSize = 3;

export function tokenizeSentence(sentence: string): string[] {
  const tokens: string[] = [];
  let opening = "";
  const parts = sentence
    .replace(/(^|\s)"\s*([^"]*?)\s*"(?=\s|[,.;:!?]|$)/g, '$1"$2"')
    .match(/\S+/g) ?? [];
  for (const part of parts) {
    if (/^\p{P}+$/u.test(part)) {
      if (!tokens.length || opening || /^[([{“‘]+$/.test(part)) opening += part;
      else tokens[tokens.length - 1] += part;
    } else {
      tokens.push(opening + part);
      opening = "";
    }
  }
  if (opening && tokens.length) tokens[tokens.length - 1] += opening;
  return tokens;
}

export function parseSoloQuestions(
  rows: readonly { id: string; name: string }[],
  difficulty: SoloDifficulty,
): SentenceQuestion[] {
  const { label, hint } = soloLevels[difficulty];
  const questions = rows.map(({ id, name }) => {
    const content: unknown = JSON.parse(name);
    if (!content || typeof content !== "object" ||
        !("sentence" in content) || typeof content.sentence !== "string" ||
        !("translation" in content) || typeof content.translation !== "string" ||
        !content.translation.trim() || !/[.!?]$/.test(content.sentence)) {
      throw new Error("Invalid sentence content");
    }
    const answer = tokenizeSentence(content.sentence);
    if (answer.length < 3 || answer.length > 15) throw new Error("Invalid sentence length");
    return {
      id,
      level: label,
      answer,
      words: [...answer],
      hint: "hint" in content && typeof content.hint === "string" && content.hint.trim() ? content.hint : hint,
      translation: content.translation,
    };
  });
  if (new Set(questions.map(sentenceKey)).size < soloRoundSize) throw new Error("Not enough unique sentences");
  return questions;
}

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
  const seen = new Set(previous);
  const fresh = shuffle(unique.filter(question => !seen.has(sentenceKey(question))), random);
  const repeats = shuffle(unique.filter(question => seen.has(sentenceKey(question))), random);
  const round = shuffle([...fresh, ...repeats].slice(0, soloRoundSize), random);

  // When a sentence must repeat, avoid showing the same opening challenge.
  if (round.length > 1 && sentenceKey(round[0]) === previous[0]) {
    const index = 1 + Math.floor(random() * (round.length - 1));
    [round[0], round[index]] = [round[index], round[0]];
  }
  return round;
}

export function scrambleSoloWords(question: SentenceQuestion): SentenceQuestion {
  const words = shuffleWords(question.words);
  if (words.every((word, index) => word === question.words[index])) {
    const differentIndex = words.findIndex(word => word !== words[0]);
    if (differentIndex > 0) [words[0], words[differentIndex]] = [words[differentIndex], words[0]];
  }
  return { ...question, words };
}

export function evaluateSentence(selectedWords: readonly string[], answer: readonly string[]): "incomplete" | "correct" | "incorrect" {
  if (selectedWords.length !== answer.length) return "incomplete";
  const normalize = (words: readonly string[]) => words.join(" ").toLowerCase().replace(/[.!?]$/, "");
  return normalize(selectedWords) === normalize(answer) ? "correct" : "incorrect";
}
