export const avatars = [
  { id: 'default', label: 'Moon', symbol: '☾', tone: 'lavender' },
  { id: 'comet', label: 'Comet', symbol: '◇', tone: 'blue' },
  { id: 'spark', label: 'Spark', symbol: '✦', tone: 'gold' },
  { id: 'bloom', label: 'Bloom', symbol: '✿', tone: 'mint' },
] as const;

export function avatarFor(id: unknown) {
  return avatars.find(avatar => avatar.id === id) ?? avatars[0];
}
