export type Vocabulary = {
  id: string;
  word: string;
  visual: string;
  kind: 'emoji' | 'swatch' | 'digit';
  ukWord?: string;
};

export const difficulties = {
  Easy: { pairs: 6, columns: 4 },
  Medium: { pairs: 9, columns: 6 },
  Hard: { pairs: 12, columns: 8 },
} as const;
export type Difficulty = keyof typeof difficulties;
export type Card = { item: Vocabulary; face: 'visual' | 'word' };
export type Round = {
  cards: Card[];
  opened: number[];
  matched: number[];
  moves: number;
  startedAt: number | null;
  endedAt: number | null;
};

function shuffle<T>(values: readonly T[], random: () => number) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const normalize = (value: string) => value.normalize('NFKC').replace(/[\uFE0E\uFE0F]/g, '').trim().toLowerCase();

export function uniqueItems(items: readonly Vocabulary[]) {
  const ids = new Set<string>();
  const words = new Set<string>();
  const visuals = new Set<string>();
  return items.filter(item => {
    const names = [item.word, item.ukWord ?? item.word].map(normalize);
    const visual = item.kind + ':' + normalize(item.visual);
    if (ids.has(item.id) || names.some(name => !name || words.has(name)) || visuals.has(visual)) return false;
    ids.add(item.id);
    names.forEach(name => words.add(name));
    visuals.add(visual);
    return true;
  });
}

export function makeRound(items: readonly Vocabulary[], pairs: number, random = Math.random): Round | null {
  // An older Medium configuration stores 8 pairs for its 16-card board.
  const pairCount = pairs === 8 ? difficulties.Medium.pairs : pairs;
  if (!Number.isInteger(pairCount) || pairCount < 1) return null;
  const selected = shuffle(uniqueItems(items), random).slice(0, pairCount);
  if (selected.length !== pairCount) return null;
  const cards = shuffle(selected.flatMap<Card>(item => [{ item, face: 'visual' }, { item, face: 'word' }]), random);
  return { cards, opened: [], matched: [], moves: 0, startedAt: null, endedAt: null };
}

export function reveal(round: Round, index: number, now: number) {
  const card = round.cards[index];
  if (!card || round.endedAt !== null || round.opened.length === 2 ||
      round.opened.includes(index) || round.matched.includes(index)) return round;
  const startedAt = round.startedAt ?? now;
  const first = round.opened[0];
  if (first === undefined) return { ...round, opened: [index], startedAt };
  const moves = round.moves + 1;
  if (round.cards[first].item.id !== card.item.id) return { ...round, opened: [first, index], moves };
  const matched = [...round.matched, first, index];
  return { ...round, opened: [], moves, matched, endedAt: matched.length === round.cards.length ? now : null };
}

export function closeMismatch(round: Round): Round {
  return round.opened.length === 2 ? { ...round, opened: [] } : round;
}
