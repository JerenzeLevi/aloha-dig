import { TILE_COUNT, isHit, randomPlacements, tilesOf } from '../board';
import { createMatch, matchReducer, targetBeach, type MatchAction } from '../matchReducer';
import type { Match, PlayerId } from '../types';

export const run = (match: Match, ...actions: MatchAction[]) => actions.reduce(matchReducer, match);

export function plantedMatch(starter: PlayerId = 0, truthOrDare = false): Match {
  return run(
    createMatch({ names: ['Leilani', 'Kai'], truthOrDare, starter }),
    { type: 'ready' },
    { type: 'setPlacements', placements: randomPlacements() },
    { type: 'savePlanting' },
    { type: 'ready' },
    { type: 'setPlacements', placements: randomPlacements() },
    { type: 'savePlanting' }
  );
}

export const itemTiles = (match: Match, digger: PlayerId) =>
  targetBeach(match, digger).flatMap(tilesOf);

export const sandTiles = (match: Match, digger: PlayerId) =>
  Array.from({ length: TILE_COUNT }, (_, tile) => tile).filter(
    (tile) => !isHit(targetBeach(match, digger), tile)
  );

export function wonMatch(winner: PlayerId = 0, truthOrDare = false): Match {
  const match = run(plantedMatch(winner, truthOrDare), { type: 'ready' });
  return run(match, ...itemTiles(match, winner).map((tile) => ({ type: 'dig' as const, tile })));
}
