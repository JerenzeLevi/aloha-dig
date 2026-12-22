import { plantedMatch, run, sandTiles, wonMatch } from '@/game/__tests__/helpers';
import { DEFAULT_PREFS, parseMatch, parsePrefs, serializeMatch } from '../storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

test('a match survives saving and reopens on the pass screen', () => {
  const digging = run(plantedMatch(0), { type: 'ready' });
  const missed = run(digging, { type: 'dig', tile: sandTiles(digging, 0)[0] });
  const restored = parseMatch(serializeMatch(missed));
  expect(restored?.players).toEqual(missed.players);
  expect(restored?.phase).toEqual({ type: 'handoff', to: 1, next: 'digging' });
});

test('a finished match keeps its winner', () => {
  const won = wonMatch(1, true);
  expect(parseMatch(serializeMatch(won))).toEqual(won);
});

test('damaged, outdated and impossible saves are discarded', () => {
  const match = plantedMatch(0);
  const broken = (change: object) => JSON.stringify({ version: 1, match: { ...match, ...change } });
  expect(parseMatch(null)).toBeNull();
  expect(parseMatch('{oops')).toBeNull();
  expect(parseMatch(JSON.stringify({ version: 0, match }))).toBeNull();
  expect(parseMatch(broken({ players: [] }))).toBeNull();
  expect(parseMatch(broken({ phase: { type: 'party' } }))).toBeNull();
  expect(parseMatch(broken({ phase: { type: 'finished', challenge: { stage: 'off' } } }))).toBeNull();
  const overlapping = { ...match.players[0], placements: [] };
  expect(parseMatch(broken({ players: [overlapping, match.players[1]] }))).toBeNull();
});

test('unreadable settings fall back to the defaults', () => {
  expect(parsePrefs('nope')).toEqual(DEFAULT_PREFS);
  expect(parsePrefs('{"sound":false,"names":["A"]}')).toEqual({ ...DEFAULT_PREFS, sound: false });
});
