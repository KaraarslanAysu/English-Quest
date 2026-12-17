export type Question<Item> = { answer: Item; options: Item[] };

export function makeQuestion<Item>(items: readonly Item[], previous?: Item, random = Math.random): Question<Item> {
  const candidates = items.filter(item => item !== previous);
  const answer = candidates[Math.floor(random() * candidates.length)];
  const distractors = items.filter(item => item !== answer);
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
