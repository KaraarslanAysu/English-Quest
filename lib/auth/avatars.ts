export const avatars = [
  { id: 'default', label: 'Moon', tone: 'lavender', skin: '#bd7858', hair: '#382437', cut: 'waves', shirt: '#775399' },
  { id: 'comet', label: 'Comet', tone: 'blue', skin: '#efb387', hair: '#563424', cut: 'sweep', shirt: '#315f91' },
  { id: 'spark', label: 'Spark', tone: 'gold', skin: '#8a513b', hair: '#241a29', cut: 'curls', shirt: '#97713d' },
  { id: 'bloom', label: 'Bloom', tone: 'mint', skin: '#e8a580', hair: '#4b2d26', cut: 'bob', shirt: '#437969' },
  { id: 'atlas', label: 'Atlas', tone: 'mint', skin: '#965939', hair: '#2c1f24', cut: 'crop', shirt: '#346c65' },
  { id: 'sage', label: 'Sage', tone: 'rose', skin: '#f1bf9f', hair: '#793d34', cut: 'wrap', shirt: '#9e5266' },
  { id: 'river', label: 'River', tone: 'blue', skin: '#af745c', hair: '#241f2b', cut: 'bob', shirt: '#3e6894' },
  { id: 'fern', label: 'Fern', tone: 'mint', skin: '#e1a47d', hair: '#2b2723', cut: 'waves', shirt: '#507e52' },
  { id: 'sunny', label: 'Sunny', tone: 'gold', skin: '#f0b38b', hair: '#a65a35', cut: 'curls', shirt: '#a2672f' },
  { id: 'nova', label: 'Nova', tone: 'lavender', skin: '#6e4037', hair: '#1e1b26', cut: 'wrap', shirt: '#65529b' },
  { id: 'pearl', label: 'Pearl', tone: 'rose', skin: '#f2c5a5', hair: '#5d4b44', cut: 'sweep', shirt: '#954959' },
  { id: 'cedar', label: 'Cedar', tone: 'gold', skin: '#c18863', hair: '#573c2b', cut: 'crop', shirt: '#836135' },
  { id: 'luna', label: 'Luna', tone: 'mint' },
  { id: 'milo', label: 'Milo', tone: 'mint' },
  { id: 'olive', label: 'Olive', tone: 'mint' },
  { id: 'jade', label: 'Jade', tone: 'mint' },
  { id: 'fox', label: 'Fox', tone: 'mint' },
  { id: 'cat', label: 'Cat', tone: 'mint' },
  { id: 'dog', label: 'Dog', tone: 'mint' },
  { id: 'rabbit', label: 'Rabbit', tone: 'mint' },
  { id: 'panda', label: 'Panda', tone: 'mint' },
  { id: 'bear', label: 'Bear', tone: 'mint' },
  { id: 'owl', label: 'Owl', tone: 'mint' },
  { id: 'frog', label: 'Frog', tone: 'mint' },
  { id: 'otter', label: 'Otter', tone: 'mint' },
  { id: 'lion', label: 'Lion', tone: 'mint' },
  { id: 'koala', label: 'Koala', tone: 'mint' },
  { id: 'penguin', label: 'Penguin', tone: 'mint' },
] as const;

export const avatarGroups = [
  { id: 'characters', label: 'Characters' },
  { id: 'animals', label: 'Animals' },
  { id: 'icons', label: 'Icons' },
] as const;

export function avatarGroup(id: unknown) {
  const index = avatars.findIndex(avatar => avatar.id === id);
  return index < 4 ? 'icons' : index < 16 ? 'characters' : 'animals';
}

export function avatarFor(id: unknown) {
  return avatars.find(avatar => avatar.id === id) ?? avatars[0];
}
