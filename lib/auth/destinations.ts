const games = new Set([
  '/games/hangman', '/games/hangman/solo', '/games/hangman/teacher',
  '/games/sentence-scramble', '/games/sentence-scramble/solo', '/games/sentence-scramble/teacher',
  '/games/number-balloons', '/games/number-balloons/play', '/games/house-parts',
  '/games/who-is-it', '/learning/alphabet',
]);

export function gameDestination(value: unknown) {
  return typeof value === 'string' && games.has(value) ? value : null;
}
