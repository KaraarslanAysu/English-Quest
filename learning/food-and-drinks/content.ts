import type { Accent } from '../../lib/pronunciation';

export const categories = ['All', 'Fruits', 'Vegetables', 'Breakfast', 'Meals', 'Desserts', 'Drinks'] as const;
type Category = typeof categories[number];

const pastels = {
  blush: '#f9e3eb',
  rose: '#f7dce5',
  peach: '#fbe5da',
  butter: '#fbefce',
  cream: '#f4e9dc',
  lavender: '#ece3f8',
  mint: '#e1f3e7',
  sage: '#e9efd9',
  sky: '#dfedf9',
} as const;

export type FoodItem = {
  id: string;
  name: string;
  example: string;
  category: Exclude<Category, 'All'>;
  icon: string;
  pastel: keyof typeof pastels;
};

// Names, phrases and categories follow the local Azure Speech generation manifest.
export const foodItems: readonly FoodItem[] = [
  { id: "apple", name: "Apple", example: "A crisp red apple", category: "Fruits", icon: "🍎", pastel: "rose" },
  { id: "banana", name: "Banana", example: "A sweet yellow banana", category: "Fruits", icon: "🍌", pastel: "butter" },
  { id: "strawberry", name: "Strawberry", example: "Fresh sweet strawberries", category: "Fruits", icon: "🍓", pastel: "blush" },
  { id: "orange", name: "Orange", example: "A juicy ripe orange", category: "Fruits", icon: "🍊", pastel: "peach" },
  { id: "grapes", name: "Grapes", example: "A bunch of sweet grapes", category: "Fruits", icon: "🍇", pastel: "lavender" },
  { id: "watermelon", name: "Watermelon", example: "Cold sliced watermelon", category: "Fruits", icon: "🍉", pastel: "mint" },
  { id: "carrot", name: "Carrot", example: "A crunchy orange carrot", category: "Vegetables", icon: "🥕", pastel: "peach" },
  { id: "tomato", name: "Tomato", example: "A ripe red tomato", category: "Vegetables", icon: "🍅", pastel: "rose" },
  { id: "broccoli", name: "Broccoli", example: "Steamed green broccoli", category: "Vegetables", icon: "🥦", pastel: "mint" },
  { id: "potato", name: "Potato", example: "A warm baked potato", category: "Vegetables", icon: "🥔", pastel: "cream" },
  { id: "cucumber", name: "Cucumber", example: "Sliced fresh cucumber", category: "Vegetables", icon: "🥒", pastel: "sage" },
  { id: "corn", name: "Corn", example: "Sweet golden corn", category: "Vegetables", icon: "🌽", pastel: "butter" },
  { id: "bread", name: "Bread", example: "A slice of bread", category: "Breakfast", icon: "🍞", pastel: "cream" },
  { id: "egg", name: "Egg", example: "A boiled egg", category: "Breakfast", icon: "🥚", pastel: "blush" },
  { id: "cheese", name: "Cheese", example: "A piece of cheese", category: "Breakfast", icon: "🧀", pastel: "butter" },
  { id: "pancakes", name: "Pancakes", example: "A stack of pancakes", category: "Breakfast", icon: "🥞", pastel: "peach" },
  { id: "croissant", name: "Croissant", example: "A buttery croissant", category: "Breakfast", icon: "🥐", pastel: "cream" },
  { id: "cereal", name: "Cereal", example: "A bowl of cereal", category: "Breakfast", icon: "🥣", pastel: "lavender" },
  { id: "pizza", name: "Pizza", example: "A slice of pizza", category: "Meals", icon: "🍕", pastel: "peach" },
  { id: "burger", name: "Burger", example: "A beef burger", category: "Meals", icon: "🍔", pastel: "cream" },
  { id: "pasta", name: "Pasta", example: "A bowl of pasta", category: "Meals", icon: "🍝", pastel: "rose" },
  { id: "sandwich", name: "Sandwich", example: "A cheese sandwich", category: "Meals", icon: "🥪", pastel: "butter" },
  { id: "salad", name: "Salad", example: "A fresh salad", category: "Meals", icon: "🥗", pastel: "mint" },
  { id: "soup", name: "Soup", example: "A bowl of soup", category: "Meals", icon: "🥣", pastel: "blush" },
  { id: "cake", name: "Cake", example: "A slice of cake", category: "Desserts", icon: "🍰", pastel: "blush" },
  { id: "cookie", name: "Cookie", example: "A chocolate cookie", category: "Desserts", icon: "🍪", pastel: "cream" },
  { id: "ice-cream", name: "Ice cream", example: "A scoop of ice cream", category: "Desserts", icon: "🍨", pastel: "lavender" },
  { id: "chocolate", name: "Chocolate", example: "A bar of chocolate", category: "Desserts", icon: "🍫", pastel: "peach" },
  { id: "doughnut", name: "Doughnut", example: "A glazed doughnut", category: "Desserts", icon: "🍩", pastel: "rose" },
  { id: "cupcake", name: "Cupcake", example: "A vanilla cupcake", category: "Desserts", icon: "🧁", pastel: "butter" },
  { id: "water", name: "Water", example: "A glass of water", category: "Drinks", icon: "💧", pastel: "sky" },
  { id: "milk", name: "Milk", example: "A glass of milk", category: "Drinks", icon: "🥛", pastel: "lavender" },
  { id: "coffee", name: "Coffee", example: "A cup of coffee", category: "Drinks", icon: "☕", pastel: "cream" },
  { id: "tea", name: "Tea", example: "A cup of tea", category: "Drinks", icon: "🍵", pastel: "sage" },
  { id: "orange-juice", name: "Orange juice", example: "A glass of orange juice", category: "Drinks", icon: "🧃", pastel: "peach" },
  { id: "lemonade", name: "Lemonade", example: "A glass of lemonade", category: "Drinks", icon: "🍋", pastel: "butter" },
];

export function foodIn(category: Category) {
  return category === 'All' ? foodItems : foodItems.filter(item => item.category === category);
}

export function foodLabel(item: FoodItem, _accent: Accent, part: 'name' | 'example' = 'name') {
  return item[part];
}

export function foodClip(item: FoodItem, accent: Accent, part: 'name' | 'example') {
  if (process.env.NODE_ENV !== 'development') return;
  const kind = part === 'name' ? 'words' : 'phrases';
  return `/learning/food-and-drinks/audio/${accent}/${kind}/${item.id}.mp3`;
}

export function foodPastel(item: FoodItem) {
  return pastels[item.pastel];
}
