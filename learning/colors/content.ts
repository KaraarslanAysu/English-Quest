import type { Accent } from '../../lib/pronunciation';

export const categories = ['All', 'Primary', 'Warm', 'Cool', 'Neutral', 'Pastel'] as const;
export type Category = typeof categories[number];

export type Color = {
  id: string;
  name: string;
  example: string;
  icon: string;
  category: Exclude<Category, 'All'>;
  shades: readonly [string, string];
  clips?: Partial<Record<Accent, { name?: string; example?: string }>>;
};

export const colors: readonly Color[] = [
  { id: 'red', name: 'Red', example: 'Red apple', icon: '🍎', category: 'Primary', shades: ['#ffcdc8', '#ec594e'] },
  { id: 'blue', name: 'Blue', example: 'Blue ocean', icon: '🌊', category: 'Primary', shades: ['#b9e8fd', '#4294ec'] },
  { id: 'yellow', name: 'Yellow', example: 'Yellow sun', icon: '☀️', category: 'Primary', shades: ['#fff5c3', '#f9d24e'] },
  { id: 'green', name: 'Green', example: 'Green leaf', icon: '🌿', category: 'Cool', shades: ['#c0f5dd', '#4bc49a'] },
  { id: 'orange', name: 'Orange', example: 'Orange carrot', icon: '🥕', category: 'Warm', shades: ['#ffdfc2', '#ff964b'] },
  { id: 'purple', name: 'Purple', example: 'Purple grapes', icon: '🍇', category: 'Cool', shades: ['#ead7fb', '#a16ad5'] },
  { id: 'pink', name: 'Pink', example: 'Pink flower', icon: '🌸', category: 'Pastel', shades: ['#ffe2ef', '#e88bb3'] },
  { id: 'brown', name: 'Brown', example: 'Brown bear', icon: '🐻', category: 'Warm', shades: ['#d6b7a3', '#84583e'] },
  { id: 'black', name: 'Black', example: 'Black cat', icon: '🐈‍⬛', category: 'Neutral', shades: ['#5b5e66', '#16181e'] },
  { id: 'white', name: 'White', example: 'White cloud', icon: '☁️', category: 'Neutral', shades: ['#fff', '#f1f3f7'] },
  { id: 'gray', name: 'Gray', example: 'Gray elephant', icon: '🐘', category: 'Neutral', shades: ['#bfc4ce', '#757d8c'] },
  { id: 'navy-blue', name: 'Navy Blue', example: 'Navy blue sky', icon: '🌌', category: 'Cool', shades: ['#6179ae', '#233963'] },
  { id: 'turquoise', name: 'Turquoise', example: 'Turquoise sea', icon: '🏝️', category: 'Cool', shades: ['#a0f8e9', '#19c9bf'] },
  { id: 'gold', name: 'Gold', example: 'Gold crown', icon: '👑', category: 'Warm', shades: ['#ffe39a', '#d9990d'] },
  { id: 'silver', name: 'Silver', example: 'Silver spoon', icon: '🥄', category: 'Neutral', shades: ['#e9edf4', '#a4b0c2'] },
  { id: 'beige', name: 'Beige', example: 'Beige sand', icon: '🏖️', category: 'Pastel', shades: ['#f8eddc', '#d0b596'] },
];

export function clipSource(color: Color, accent: Accent, part: 'name' | 'example') {
  if (process.env.NODE_ENV === 'development') {
    const kind = part === 'name' ? 'words' : 'phrases';
    return `/learning/colors/audio/${accent}/${kind}/${color.id}.mp3`;
  }
  return color.clips?.[accent]?.[part];
}

export function label(color: Color, accent: Accent, part: 'name' | 'example' = 'name') {
  return accent === 'en-GB' && color.id === 'gray' ? color[part].replace('Gray', 'Grey') : color[part];
}

export function colorsIn(category: Category) {
  return category === 'All' ? colors : colors.filter(color => color.category === category);
}
