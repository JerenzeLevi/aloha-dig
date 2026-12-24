import { randomPlacements } from '../board';
import {
  createMatch,
  isTurnOver,
  lastDigResult,
  matchReducer,
  scoreOf,
  toSafePhase,
  winnerOf,
} from '../matchReducer';
import { itemTiles, plantedMatch, run, sandTiles, wonMatch } from './helpers';

describe('planting', () => {
  const start = createMatch({ names: ['A', 'B'], truthOrDare: false, starter: 1 });

  test('both players plant behind a pass screen, then the starter digs', () => {
    expect(start.phase).toEqual({ type: 'handoff', to: 0, next: 'planting' });
    expect(plantedMatch(1).phase).toEqual({ type: 'handoff', to: 1, next: 'digging' });
    expect(plantedMatch(0).phase).toEqual({ type: 'handoff', to: 0, next: 'digging' });
  });

  test('saving needs all seven items', () => {
    const planting = run(start, { type: 'ready' });
    expect(matchReducer(planting, { type: 'savePlanting' })).toBe(planting);
    const almost = run(
      planting,
      { type: 'setPlacements', placements: randomPlacements() },
      { type: 'remove', id: 'slipper' }
    );
    expect(matchReducer(almost, { type: 'savePlanting' })).toBe(almost);
  });

  test('blocked placements are ignored and items can be moved', () => {
    const placed = run(
      start,
      { type: 'ready' },
      { type: 'place', placement: { id: 'torch', row: 0, col: 0, rotated: false } }
    );
    const blocked = { id: 'slipper' as const, row: 0, col: 3, rotated: false };
    expect(matchReducer(placed, { type: 'place', placement: blocked })).toBe(placed);
    const moved = run(placed, {
      type: 'place',
      placement: { id: 'torch', row: 4, col: 4, rotated: true },
    });
    expect(moved.players[0].placements).toEqual([{ id: 'torch', row: 4, col: 4, rotated: true }]);
  });
});

describe('digging', () => {
  const match = run(plantedMatch(0), { type: 'ready' });

  test('a hit keeps the turn', () => {
    const hit = run(match, { type: 'dig', tile: itemTiles(match, 0)[0] });
    expect(lastDigResult(hit)).toMatchObject({ hit: true, completed: null });
    expect(isTurnOver(hit)).toBe(false);
    expect(matchReducer(hit, { type: 'endTurn' })).toBe(hit);
  });

  test('a miss ends the turn and the other player digs at once', () => {
    const [first, second] = sandTiles(match, 0);
    const miss = run(match, { type: 'dig', tile: first });
    expect(isTurnOver(miss)).toBe(true);
    expect(matchReducer(miss, { type: 'dig', tile: second })).toBe(miss);
    expect(run(miss, { type: 'endTurn' }).phase).toEqual({
      type: 'digging',
      player: 1,
      digsThisTurn: 0,
    });
  });

  test('repeat and off-board digs are rejected', () => {
    const tile = itemTiles(match, 0)[0];
    const hit = run(match, { type: 'dig', tile });
    expect(matchReducer(hit, { type: 'dig', tile })).toBe(hit);
    expect(matchReducer(hit, { type: 'dig', tile: 100 })).toBe(hit);
    expect(matchReducer(hit, { type: 'dig', tile: -1 })).toBe(hit);
  });

  test('the last tile of an item announces that item', () => {
    const first = match.players[1].placements[0];
    const tiles = itemTiles(match, 0).slice(0, 5);
    const done = run(match, ...tiles.map((tile) => ({ type: 'dig' as const, tile })));
    expect(lastDigResult(done)?.completed).toBe(first.id);
  });

  test('the 25th hit wins, not the 24th', () => {
    const digs = itemTiles(match, 0).map((tile) => ({ type: 'dig' as const, tile }));
    const almost = run(match, ...digs.slice(0, 24));
    expect(almost.phase.type).toBe('digging');
    expect(winnerOf(almost)).toBeNull();
    const won = run(almost, digs[24]);
    expect(won.phase).toEqual({ type: 'finished', challenge: { stage: 'off' } });
    expect(winnerOf(won)).toBe(0);
    expect(scoreOf(won)).toEqual([1, 0]);
  });
});

test('a rematch keeps the score and lets the loser start', () => {
  const next = run(wonMatch(1), { type: 'rematch' });
  expect(next.starter).toBe(0);
  expect(scoreOf(next)).toEqual([0, 1]);
  expect(next.players[0].placements).toEqual([]);
  expect(next.players[1].digs).toEqual([]);
});

describe('truth or dare', () => {
  const picking = run(
    wonMatch(0, true),
    { type: 'startChallenge' },
    { type: 'dealCards', kind: 'dare', options: ['dare-1', 'dare-2', 'dare-3'], usedCards: [] }
  );
  const card = run(picking, { type: 'pickCard', cardId: 'dare-2' });

  test('comes before the rematch', () => {
    const won = wonMatch(0, true);
    expect(matchReducer(won, { type: 'rematch' })).toBe(won);
    const done = run(card, { type: 'finishChallenge', skipped: false });
    expect(run(done, { type: 'rematch' }).usedCards).toEqual(['dare-2']);
  });

  test('only a dealt card can be picked', () => {
    expect(matchReducer(picking, { type: 'pickCard', cardId: 'dare-9' })).toBe(picking);
  });

  test('skipping needs the winner to be asked first', () => {
    expect(matchReducer(card, { type: 'finishChallenge', skipped: true })).toBe(card);
    const asked = run(card, { type: 'askSkip' });
    expect(run(asked, { type: 'refuseSkip' })).toEqual(card);
    expect(run(asked, { type: 'finishChallenge', skipped: true }).phase).toEqual({
      type: 'finished',
      challenge: { stage: 'done', skipped: true },
    });
  });
});

test('reopening a match never lands on a visible beach', () => {
  const planting = run(createMatch({ names: ['A', 'B'], truthOrDare: false, starter: 0 }), {
    type: 'ready',
  });
  expect(toSafePhase(planting).phase).toEqual({ type: 'handoff', to: 0, next: 'planting' });

  const digging = run(plantedMatch(0), { type: 'ready' });
  expect(toSafePhase(digging).phase).toMatchObject({ type: 'handoff', to: 0 });
  const missed = run(digging, { type: 'dig', tile: sandTiles(digging, 0)[0] });
  expect(toSafePhase(missed).phase).toMatchObject({ type: 'handoff', to: 1 });
});
