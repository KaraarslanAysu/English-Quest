import { colors, label } from '../../learning/colors/content';
import { foodItems } from '../../learning/food-and-drinks/content';
import { numbers } from '../../learning/numbers/content';
import { topicItems } from '../../learning/vocabulary-topics/content';
import type { Vocabulary } from './round';

const animals = topicItems.animals.map<Vocabulary>(item => ({
  id: 'animal:' + item.id, word: item.word, visual: item.icon, kind: 'emoji',
}));
const food = foodItems.map<Vocabulary>(item => ({
  id: 'food:' + item.id, word: item.name, visual: item.icon, kind: 'emoji',
}));
const palette = colors.map<Vocabulary>(item => ({
  id: 'color:' + item.id, word: label(item, 'en-US'), ukWord: label(item, 'en-GB'),
  visual: item.shades[1], kind: 'swatch',
}));
const digits = numbers.map<Vocabulary>(item => ({
  id: 'number:' + item.id, word: item.name, visual: item.id, kind: 'digit',
}));

export const categories = {
  Animals: animals,
  'Food & Drinks': food,
  Colors: palette,
  Numbers: digits,
  Mixed: [...animals, ...food, ...palette, ...digits],
} satisfies Record<string, Vocabulary[]>;
export type Category = keyof typeof categories;
export const categoryIcons: Record<Category, string> = {
  Animals: '🐾', 'Food & Drinks': '🍎', Colors: '🎨', Numbers: '123', Mixed: '📚',
};
