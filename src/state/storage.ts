import AsyncStorage from '@react-native-async-storage/async-storage';

import { TILE_COUNT, canPlace, isCompleteBoard } from '@/game/board';
import { ITEMS } from '@/game/items';
import { toSafePhase, winnerOf } from '@/game/matchReducer';
import type { Match, Placement, Player } from '@/game/types';
import { DECKS } from '@/party/cards';

const SAVE_VERSION = 1;
const MATCH_KEY = 'aloha-dig/match';
const PREFS_KEY = 'aloha-dig/prefs';

export interface Prefs {
  music: boolean;
  sound: boolean;
  vibration: boolean;
  truthOrDare: boolean;
  names: [string, string];
  usedCards: string[];
}

export const DEFAULT_PREFS: Prefs = {
  music: true,
  sound: true,
  vibration: true,
  truthOrDare: false,
  names: ['', ''],
  usedCards: [],
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isPlayerId = (value: unknown) => value === 0 || value === 1;
const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === 'string');

function isPlacements(value: unknown): value is Placement[] {
  if (!Array.isArray(value)) return false;
  const shaped = value.every(
    (p) => isObject(p) && ITEMS.some((item) => item.id === p.id) && typeof p.rotated === 'boolean'
  );
  const placements = value as Placement[];
  return (
    shaped &&
    new Set(placements.map((p) => p.id)).size === placements.length &&
    placements.every((p) => canPlace(placements, p))
  );
}

function isPlayer(value: unknown): value is Player {
  return (
    isObject(value) &&
    typeof value.name === 'string' &&
    isPlacements(value.placements) &&
    Array.isArray(value.digs) &&
    new Set(value.digs).size === value.digs.length &&
    value.digs.every((tile) => Number.isInteger(tile) && tile >= 0 && tile < TILE_COUNT)
  );
}

function isChallenge(value: unknown): boolean {
  if (!isObject(value)) return false;
  const { stage, kind } = value;
  if (stage === 'off' || stage === 'waiting' || stage === 'choose') return true;
  if (stage === 'done') return typeof value.skipped === 'boolean';
  if (kind !== 'truth' && kind !== 'dare') return false;
  const known = (id: unknown) => typeof id === 'string' && id in DECKS[kind];
  if (stage === 'pick') {
    return Array.isArray(value.options) && value.options.length > 0 && value.options.every(known);
  }
  return (stage === 'card' || stage === 'skip') && known(value.cardId);
}

function isMatch(value: unknown): value is Match {
  if (!isObject(value)) return false;
  const { players, phase, pastWins } = value;
  if (
    !Array.isArray(players) ||
    players.length !== 2 ||
    !players.every(isPlayer) ||
    !isPlayerId(value.starter) ||
    typeof value.truthOrDare !== 'boolean' ||
    !Array.isArray(pastWins) ||
    pastWins.length !== 2 ||
    !pastWins.every((wins) => Number.isInteger(wins) && wins >= 0) ||
    !isStrings(value.usedCards) ||
    !isObject(phase)
  ) {
    return false;
  }

  const match = value as unknown as Match;
  const bothPlanted = players.every((player) => isCompleteBoard(player.placements));
  switch (phase.type) {
    case 'planting':
      return isPlayerId(phase.player);
    case 'handoff':
      return (
        isPlayerId(phase.to) &&
        (phase.next === 'planting' || (phase.next === 'digging' && bothPlanted))
      );
    case 'digging':
      return (
        isPlayerId(phase.player) &&
        bothPlanted &&
        Number.isInteger(phase.digsThisTurn) &&
        (phase.digsThisTurn as number) >= 0 &&
        (phase.digsThisTurn as number) <= players[phase.player as 0 | 1].digs.length &&
        winnerOf(match) === null
      );
    case 'finished':
      return bothPlanted && winnerOf(match) !== null && isChallenge(phase.challenge);
    default:
      return false;
  }
}

export const serializeMatch = (match: Match) => JSON.stringify({ version: SAVE_VERSION, match });

/** Returns null for missing, damaged or outdated saves. Never reopens on a visible beach. */
export function parseMatch(raw: string | null): Match | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || data.version !== SAVE_VERSION || !isMatch(data.match)) return null;
    return toSafePhase(data.match);
  } catch {
    return null;
  }
}

export function parsePrefs(raw: string | null): Prefs {
  try {
    const data: unknown = raw ? JSON.parse(raw) : null;
    if (!isObject(data)) return DEFAULT_PREFS;
    const flag = (key: 'music' | 'sound' | 'vibration' | 'truthOrDare') =>
      typeof data[key] === 'boolean' ? data[key] : DEFAULT_PREFS[key];
    return {
      music: flag('music'),
      sound: flag('sound'),
      vibration: flag('vibration'),
      truthOrDare: flag('truthOrDare'),
      names:
        isStrings(data.names) && data.names.length === 2
          ? [data.names[0], data.names[1]]
          : DEFAULT_PREFS.names,
      usedCards: isStrings(data.usedCards) ? data.usedCards : [],
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export async function loadAll(): Promise<{ match: Match | null; prefs: Prefs }> {
  const read = (key: string) => AsyncStorage.getItem(key).catch(() => null);
  const [match, prefs] = await Promise.all([read(MATCH_KEY), read(PREFS_KEY)]);
  return { match: parseMatch(match), prefs: parsePrefs(prefs) };
}

// Writes run one after another so an older save can never land on top of a newer one.
let queue: Promise<unknown> = Promise.resolve();
function enqueue(write: () => Promise<void>) {
  queue = queue.then(write).catch((error) => console.warn('Aloha Dig could not save', error));
}

export function saveMatch(match: Match | null) {
  enqueue(() =>
    match
      ? AsyncStorage.setItem(MATCH_KEY, serializeMatch(match))
      : AsyncStorage.removeItem(MATCH_KEY)
  );
}

export function savePrefs(prefs: Prefs) {
  enqueue(() => AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs)));
}
