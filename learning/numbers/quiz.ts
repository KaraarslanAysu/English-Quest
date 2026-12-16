import type { NumberItem } from './content';

export type Question = { answer: NumberItem; options: NumberItem[] };

export function makeQuestion(numbers: readonly NumberItem[], previous?: NumberItem, random = Math.random): Question {
  const candidates = numbers.filter(item => item.id !== previous?.id);
  const answer = candidates[Math.floor(random() * candidates.length)];
  const distractors = numbers.filter(item => item !== answer);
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
