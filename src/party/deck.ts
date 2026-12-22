import type { Rng } from '@/game/board';
import type { CardKind } from '@/game/types';
import { DECKS } from './cards';

export const CARDS_PER_DEAL = 3;

function shuffle<T>(values: readonly T[], rng: Rng): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Deals unused cards first. Once a deck is exhausted, its used cards go back in. */
export function dealCards(
  kind: CardKind,
  used: readonly string[],
  rng: Rng = Math.random
): { options: string[]; usedCards: string[] } {
  const deck = Object.keys(DECKS[kind]);
  const unused = deck.filter((id) => !used.includes(id));
  if (unused.length > 0) {
    return { options: shuffle(unused, rng).slice(0, CARDS_PER_DEAL), usedCards: [...used] };
  }
  return {
    options: shuffle(deck, rng).slice(0, CARDS_PER_DEAL),
    usedCards: used.filter((id) => !deck.includes(id)),
  };
}

export const cardText = (kind: CardKind, id: string) => DECKS[kind][id] ?? '';
