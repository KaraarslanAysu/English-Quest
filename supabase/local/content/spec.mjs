export const catalog = {
  games: ['id', 'slug', 'title', 'description', 'category', 'categories', 'topics', 'game_types',
    'color', 'image_url', 'icon', 'href', 'coming_soon', 'sort_order', 'is_active'],
  game_items: ['id', 'game_slug', 'name', 'room', 'sort_order', 'is_active', 'image_url'],
  who_is_it_characters: ['id', 'name', 'image_path', 'hair_color', 'eye_color', 'gender', 'has_glasses',
    'has_hat', 'hair_type', 'hair_length', 'has_beard', 'has_mustache', 'skin_tone', 'sort_order', 'is_active'],
};

export const buckets = {
  games: 'game-covers',
  game_items: 'game-assets',
  who_is_it_characters: 'who-is-it',
};

export const mimeTypes = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
