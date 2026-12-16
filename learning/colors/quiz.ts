import type { Color } from './content';

export type Question = { answer: Color; options: Color[] };

export function makeQuestion(colors: readonly Color[], previous?: Color, random = Math.random): Question {
  const candidates = colors.filter(color => color !== previous);
  const answer = candidates[Math.floor(random() * candidates.length)];
  const distractors = colors.filter(color => color !== answer);
  const options = [answer];
  while (options.length < 4) {
    options.push(distractors.splice(Math.floor(random() * distractors.length), 1)[0]);
  }
  for (let index = options.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [options[index], options[other]] = [options[other], options[index]];
  }
  return { answer, options };
}
