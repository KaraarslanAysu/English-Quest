import type { Accent } from '../../lib/pronunciation';

export const categories = ['All', '0–10', '11–20', 'Tens (30–100)'] as const;
export type Category = typeof categories[number];
export type NumberItem = {
  id: string;
  name: string;
  example: string;
  icon: string;
};

// Words and phrases mirror the Azure Numbers generation manifest.
export const numbers: readonly NumberItem[] = [
  { id: '0', name: 'Zero', example: 'Zero clouds', icon: '☀️' },
  { id: '1', name: 'One', example: 'One apple', icon: '🍎' },
  { id: '2', name: 'Two', example: 'Two birds', icon: '🐦' },
  { id: '3', name: 'Three', example: 'Three stars', icon: '⭐' },
  { id: '4', name: 'Four', example: 'Four leaves', icon: '🍀' },
  { id: '5', name: 'Five', example: 'Five fingers', icon: '✋' },
  { id: '6', name: 'Six', example: 'Six balloons', icon: '🎈' },
  { id: '7', name: 'Seven', example: 'Seven days', icon: '📅' },
  { id: '8', name: 'Eight', example: 'Eight planets', icon: '🪐' },
  { id: '9', name: 'Nine', example: 'Nine books', icon: '📚' },
  { id: '10', name: 'Ten', example: 'Ten toes', icon: '👣' },
  { id: '11', name: 'Eleven', example: 'Eleven players', icon: '⚽' },
  { id: '12', name: 'Twelve', example: 'Twelve months', icon: '🗓️' },
  { id: '13', name: 'Thirteen', example: 'Thirteen cookies', icon: '🍪' },
  { id: '14', name: 'Fourteen', example: 'Fourteen flowers', icon: '🌷' },
  { id: '15', name: 'Fifteen', example: 'Fifteen minutes', icon: '⏱️' },
  { id: '16', name: 'Sixteen', example: 'Sixteen candles', icon: '🕯️' },
  { id: '17', name: 'Seventeen', example: 'Seventeen shells', icon: '🐚' },
  { id: '18', name: 'Eighteen', example: 'Eighteen keys', icon: '🔑' },
  { id: '19', name: 'Nineteen', example: 'Nineteen birds', icon: '🐦' },
  { id: '20', name: 'Twenty', example: 'Twenty coins', icon: '🪙' },
  { id: '30', name: 'Thirty', example: 'Thirty days', icon: '📅' },
  { id: '40', name: 'Forty', example: 'Forty steps', icon: '👟' },
  { id: '50', name: 'Fifty', example: 'Fifty stars', icon: '⭐' },
  { id: '60', name: 'Sixty', example: 'Sixty mountains', icon: '⛰️' },
  { id: '70', name: 'Seventy', example: 'Seventy trees', icon: '🌳' },
  { id: '80', name: 'Eighty', example: 'Eighty diamonds', icon: '💎' },
  { id: '90', name: 'Ninety', example: 'Ninety gifts', icon: '🎁' },
  { id: '100', name: 'One hundred', example: 'One hundred points', icon: '🏅' },
];

export function categoryOf(item: NumberItem): Exclude<Category, 'All'> {
  const value = Number(item.id);
  if (value <= 10) return '0–10';
  if (value <= 20) return '11–20';
  return 'Tens (30–100)';
}

export function numbersIn(category: Category) {
  return category === 'All' ? numbers : numbers.filter(item => categoryOf(item) === category);
}

export function clipSource(item: NumberItem, accent: Accent, part: 'name' | 'example') {
  if (process.env.NODE_ENV !== 'development') return;
  const kind = part === 'name' ? 'words' : 'phrases';
  return `/learning/numbers/audio/${accent}/${kind}/${item.id}.mp3`;
}
