export type PlayerId = 0 | 1;

export type ItemId = 'surfboard' | 'torch' | 'totem' | 'ukulele' | 'slipper' | 'puffer' | 'mug';

export interface Placement {
  id: ItemId;
  /** Top-left tile of the item. */
  row: number;
  col: number;
  /** false = lies left to right, true = lies top to bottom. */
  rotated: boolean;
}

export interface Player {
  name: string;
  /** Items buried in this player's own beach. */
  placements: Placement[];
  /** Tiles this player has dug in the opponent's beach, oldest first. */
  digs: number[];
}

export type CardKind = 'truth' | 'dare';

export type Challenge =
  | { stage: 'off' }
  | { stage: 'waiting' }
  | { stage: 'choose' }
  | { stage: 'pick'; kind: CardKind; options: string[] }
  | { stage: 'card'; kind: CardKind; cardId: string }
  | { stage: 'skip'; kind: CardKind; cardId: string }
  | { stage: 'done'; skipped: boolean };

export type Phase =
  | { type: 'handoff'; to: PlayerId; next: 'planting' | 'digging' }
  | { type: 'planting'; player: PlayerId }
  | { type: 'digging'; player: PlayerId; digsThisTurn: number }
  | { type: 'finished'; challenge: Challenge };

export interface Match {
  players: [Player, Player];
  phase: Phase;
  starter: PlayerId;
  truthOrDare: boolean;
  /** Wins from earlier rounds. The current round's win is derived, see scoreOf. */
  pastWins: [number, number];
  usedCards: string[];
}
