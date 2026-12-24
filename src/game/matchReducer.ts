import {
  TILE_COUNT,
  canPlace,
  foundItems,
  isCleared,
  isCompleteBoard,
  isHit,
  itemAtTile,
  withPlacement,
} from './board';
import type { CardKind, ItemId, Match, Phase, Placement, Player, PlayerId } from './types';

export interface NewMatchOptions {
  names: [string, string];
  truthOrDare: boolean;
  starter: PlayerId;
  usedCards?: string[];
}

export type MatchAction =
  | { type: 'ready' }
  | { type: 'place'; placement: Placement }
  | { type: 'remove'; id: ItemId }
  | { type: 'setPlacements'; placements: Placement[] }
  | { type: 'savePlanting' }
  | { type: 'dig'; tile: number }
  | { type: 'endTurn' }
  | { type: 'startChallenge' }
  | { type: 'dealCards'; kind: CardKind; options: string[]; usedCards: string[] }
  | { type: 'pickCard'; cardId: string }
  | { type: 'askSkip' }
  | { type: 'refuseSkip' }
  | { type: 'finishChallenge'; skipped: boolean }
  | { type: 'rematch' };

export const otherPlayer = (player: PlayerId): PlayerId => (player === 0 ? 1 : 0);

const freshPlayer = (name: string): Player => ({ name, placements: [], digs: [] });

export function createMatch(options: NewMatchOptions): Match {
  return {
    players: [freshPlayer(options.names[0]), freshPlayer(options.names[1])],
    phase: { type: 'handoff', to: 0, next: 'planting' },
    starter: options.starter,
    truthOrDare: options.truthOrDare,
    pastWins: [0, 0],
    usedCards: options.usedCards ?? [],
  };
}

/** The beach a player digs in is always the opponent's. */
export const targetBeach = (match: Match, digger: PlayerId) =>
  match.players[otherPlayer(digger)].placements;

export function winnerOf(match: Match): PlayerId | null {
  for (const player of [0, 1] as const) {
    if (isCleared(targetBeach(match, player), match.players[player].digs)) return player;
  }
  return null;
}

export function scoreOf(match: Match): [number, number] {
  const winner = winnerOf(match);
  return [match.pastWins[0] + (winner === 0 ? 1 : 0), match.pastWins[1] + (winner === 1 ? 1 : 0)];
}

export interface DigResult {
  tile: number;
  hit: boolean;
  /** Set when this dig uncovered the last tile of an item. */
  completed: ItemId | null;
}

/** Result of the latest dig this turn, or null if the player has not dug yet. */
export function lastDigResult(match: Match): DigResult | null {
  const { phase } = match;
  if (phase.type !== 'digging' || phase.digsThisTurn === 0) return null;
  const { digs } = match.players[phase.player];
  const beach = targetBeach(match, phase.player);
  const tile = digs[digs.length - 1];
  const item = itemAtTile(beach, tile);
  return {
    tile,
    hit: item !== undefined,
    completed: item && foundItems([item], digs).length === 1 ? item.id : null,
  };
}

export function isTurnOver(match: Match): boolean {
  const result = lastDigResult(match);
  return result !== null && !result.hit;
}

function updatePlayer(match: Match, id: PlayerId, change: Partial<Player>): Match {
  const players: [Player, Player] = [match.players[0], match.players[1]];
  players[id] = { ...players[id], ...change };
  return { ...match, players };
}

const withPhase = (match: Match, phase: Phase): Match => ({ ...match, phase });

/** Where a reopened match may continue without showing anyone's beach. */
export function toSafePhase(match: Match): Match {
  const { phase } = match;
  if (phase.type === 'planting') {
    return withPhase(match, { type: 'handoff', to: phase.player, next: 'planting' });
  }
  if (phase.type === 'digging') {
    const to = isTurnOver(match) ? otherPlayer(phase.player) : phase.player;
    return withPhase(match, { type: 'handoff', to, next: 'digging' });
  }
  return match;
}

/** Illegal actions return the same match, so stray taps can never corrupt a game. */
export function matchReducer(match: Match, action: MatchAction): Match {
  const { phase } = match;

  switch (phase.type) {
    case 'handoff':
      if (action.type !== 'ready') return match;
      return withPhase(
        match,
        phase.next === 'planting'
          ? { type: 'planting', player: phase.to }
          : { type: 'digging', player: phase.to, digsThisTurn: 0 }
      );

    case 'planting': {
      const { placements } = match.players[phase.player];
      switch (action.type) {
        case 'place':
          if (!canPlace(placements, action.placement)) return match;
          return updatePlayer(match, phase.player, {
            placements: withPlacement(placements, action.placement),
          });
        case 'remove':
          return updatePlayer(match, phase.player, {
            placements: placements.filter((placement) => placement.id !== action.id),
          });
        case 'setPlacements':
          if (action.placements.length > 0 && !isCompleteBoard(action.placements)) return match;
          return updatePlayer(match, phase.player, { placements: action.placements });
        case 'savePlanting':
          if (!isCompleteBoard(placements)) return match;
          return withPhase(
            match,
            phase.player === 0
              ? { type: 'handoff', to: 1, next: 'planting' }
              : { type: 'handoff', to: match.starter, next: 'digging' }
          );
        default:
          return match;
      }
    }

    case 'digging': {
      if (action.type === 'endTurn') {
        if (!isTurnOver(match)) return match;
        // Both beaches show only what was dug up, so nobody has to look away between turns.
        return withPhase(match, {
          type: 'digging',
          player: otherPlayer(phase.player),
          digsThisTurn: 0,
        });
      }
      if (action.type !== 'dig' || isTurnOver(match)) return match;
      const { tile } = action;
      const { digs } = match.players[phase.player];
      if (!Number.isInteger(tile) || tile < 0 || tile >= TILE_COUNT || digs.includes(tile)) {
        return match;
      }
      const next = updatePlayer(match, phase.player, { digs: [...digs, tile] });
      if (isHit(targetBeach(match, phase.player), tile) && winnerOf(next) !== null) {
        return withPhase(next, {
          type: 'finished',
          challenge: { stage: match.truthOrDare ? 'waiting' : 'off' },
        });
      }
      return withPhase(next, { ...phase, digsThisTurn: phase.digsThisTurn + 1 });
    }

    case 'finished':
      return finishedReducer(match, phase, action);
  }
}

function finishedReducer(
  match: Match,
  phase: Extract<Phase, { type: 'finished' }>,
  action: MatchAction
): Match {
  const { challenge } = phase;
  switch (action.type) {
    case 'startChallenge':
      if (challenge.stage !== 'waiting') return match;
      return withPhase(match, { type: 'finished', challenge: { stage: 'choose' } });

    case 'dealCards':
      // First deal after choosing, or a swap the winner agreed to.
      if (challenge.stage !== 'choose' && challenge.stage !== 'skip') return match;
      return {
        ...match,
        usedCards: action.usedCards,
        phase: {
          type: 'finished',
          challenge: { stage: 'pick', kind: action.kind, options: action.options },
        },
      };

    case 'pickCard':
      if (challenge.stage !== 'pick' || !challenge.options.includes(action.cardId)) return match;
      return {
        ...match,
        usedCards: [...match.usedCards.filter((id) => id !== action.cardId), action.cardId],
        phase: {
          type: 'finished',
          challenge: { stage: 'card', kind: challenge.kind, cardId: action.cardId },
        },
      };

    case 'askSkip':
      if (challenge.stage !== 'card') return match;
      return withPhase(match, { type: 'finished', challenge: { ...challenge, stage: 'skip' } });

    case 'refuseSkip':
      if (challenge.stage !== 'skip') return match;
      return withPhase(match, { type: 'finished', challenge: { ...challenge, stage: 'card' } });

    case 'finishChallenge':
      if (challenge.stage !== (action.skipped ? 'skip' : 'card')) return match;
      return withPhase(match, {
        type: 'finished',
        challenge: { stage: 'done', skipped: action.skipped },
      });

    case 'rematch': {
      const winner = winnerOf(match);
      if (winner === null || (challenge.stage !== 'off' && challenge.stage !== 'done')) {
        return match;
      }
      return {
        ...createMatch({
          names: [match.players[0].name, match.players[1].name],
          truthOrDare: match.truthOrDare,
          starter: otherPlayer(winner),
          usedCards: match.usedCards,
        }),
        pastWins: scoreOf(match),
      };
    }

    default:
      return match;
  }
}
