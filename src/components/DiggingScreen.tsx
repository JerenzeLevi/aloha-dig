import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { foundItems, isHit } from '@/game/board';
import { ITEMS, TOTAL_ITEM_TILES, itemById } from '@/game/items';
import { isTurnOver, lastDigResult, otherPlayer, targetBeach, winnerOf } from '@/game/matchReducer';
import type { ItemId, Match, PlayerId } from '@/game/types';
import { useGame } from '@/state/MatchProvider';
import { colors, fonts, playerColors } from '@/theme';
import { Board } from './Board';
import { GameHeader } from './GameHeader';
import { ItemArt } from './ItemArt';
import { FallingPetals } from './Motion';
import { Button, Screen } from './ui';

/** Time to see the empty hole before the other player's turn begins. */
const NEXT_TURN_MS = 1300;

/** After a win, long enough that a tap meant for the Dig button cannot skip it. */
const LOCKED_FOR_MS = 1500;

/** Height of everything on this screen except the two boards. */
const CONTROLS_HEIGHT = 262;

function useBattleSizes() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const room = height - insets.top - insets.bottom - CONTROLS_HEIGHT;
  const big = Math.max(230, Math.min(width - 24, 420, room * 0.66));
  return { big, small: Math.max(110, Math.min(200, room - big)) };
}

/**
 * Both beaches at once: the one being dug is large, the digger's own is below it. Each shows only
 * what has been dug up, so the phone can lie between the players. The winning dig stays on this same
 * screen, so nothing has to be rebuilt at the big moment.
 */
export function DiggingScreen({
  match,
  player,
  won,
  onPause,
  onSeeResults,
}: {
  match: Match;
  /** Whose turn it is, or who won. */
  player: PlayerId;
  won: boolean;
  onPause: () => void;
  onSeeResults: () => void;
}) {
  const { dispatch, feedback } = useGame();
  const { big, small } = useBattleSizes();
  const [aim, setAim] = useState<number | null>(null);
  const [celebrated, setCelebrated] = useState(false);

  const rivalId = otherPlayer(player);
  const { name } = match.players[player];
  const rival = match.players[rivalId].name;
  const mine = progressOf(match, player);
  const theirs = progressOf(match, rivalId);
  const result = lastDigResult(match);
  const turnOver = isTurnOver(match);

  const nextTurn = useEffectEvent(() => {
    feedback('pass');
    dispatch({ type: 'endTurn' });
  });
  useEffect(() => {
    if (!turnOver) return;
    const timer = setTimeout(nextTurn, NEXT_TURN_MS);
    return () => clearTimeout(timer);
  }, [turnOver]);

  useEffect(() => {
    if (!won) return;
    const timer = setTimeout(() => setCelebrated(true), LOCKED_FOR_MS);
    return () => clearTimeout(timer);
  }, [won]);

  const dig = () => {
    if (aim === null) return;
    const next = dispatch({ type: 'dig', tile: aim });
    setAim(null);
    if (!next) return;
    const outcome = lastDigResult(next);
    if (winnerOf(next) !== null) feedback('win');
    else if (outcome?.completed) feedback('found');
    else feedback(outcome?.hit ? 'hit' : 'miss');
  };

  const message = (() => {
    if (won) return `Every item on ${rival}’s beach is dug up!`;
    if (turnOver) return `Just sand! ${rival} is next…`;
    if (result?.completed) return `You dug up the ${itemById(result.completed).name.toLowerCase()}! Dig again.`;
    if (result?.hit) return 'You hit something! Dig again.';
    return `${name}, tap a tile to aim, then dig.`;
  })();

  const { digs } = match.players[player];
  const latest = won ? digs[digs.length - 1] : result?.tile;

  return (
    <View style={styles.fill}>
    <Screen>
      <GameHeader
        player={player}
        title={won ? `${name} wins!` : `${name}’s turn`}
        detail={`Digging ${rival}’s beach · ${mine.hits} of ${TOTAL_ITEM_TILES}`}
        progress={mine.hits / TOTAL_ITEM_TILES}
        onPause={onPause}
      />
      <Animated.View
        key={player}
        entering={FadeInDown.duration(260)}
        style={[styles.banner, result && (result.hit ? styles.hit : styles.miss), won && styles.hit]}>
        <Text aria-live="polite" numberOfLines={1} adjustsFontSizeToFit style={styles.message}>
          {message}
        </Text>
      </Animated.View>
      <Board
        label={`${rival}’s beach`}
        size={big}
        items={mine.items}
        marks={mine.marks}
        aim={aim}
        latest={latest}
        locked={turnOver || won}
        onPressTile={(tile) => {
          setAim(tile);
          feedback('aim');
        }}
      />
      {won ? (
        <Button label="See the results" disabled={!celebrated} onPress={onSeeResults} />
      ) : (
        <Button label="Dig!" icon="shovel" silent disabled={aim === null} onPress={dig} />
      )}
      <View style={styles.row}>
        <Board label={`${name}’s beach`} size={small} items={theirs.items} marks={theirs.marks} />
        <View style={styles.side}>
          <Text numberOfLines={1} style={[styles.tag, { backgroundColor: playerColors[player] }]}>
            {name}’s beach
          </Text>
          <Text numberOfLines={1} style={styles.count}>
            {rival} found {theirs.hits} of {TOTAL_ITEM_TILES}
          </Text>
          <FoundList found={theirs.found} />
        </View>
      </View>
    </Screen>
    {won && <FallingPetals />}
    </View>
  );
}

/** Everything a player has uncovered so far, and nothing that is still hidden. */
function progressOf(match: Match, digger: PlayerId) {
  const beach = targetBeach(match, digger);
  const { digs } = match.players[digger];
  const found = foundItems(beach, digs);
  const marks = new Map(digs.map((tile) => [tile, isHit(beach, tile) ? 'hit' : 'miss'] as const));
  return {
    found,
    marks,
    hits: [...marks.values()].filter((mark) => mark === 'hit').length,
    items: beach.filter((placement) => found.includes(placement.id)),
  };
}

function FoundList({ found }: { found: readonly ItemId[] }) {
  return (
    <View style={styles.found}>
      {ITEMS.map((item) => {
        const isFound = found.includes(item.id);
        return (
          <View
            key={item.id}
            aria-label={`${item.name}${isFound ? ', found' : ', still hidden'}`}
            style={[styles.chip, isFound && styles.chipFound]}>
            <ItemArt id={item.id} tile={item.width === 2 ? 9 : 10} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  banner: { borderRadius: 10, paddingVertical: 7, paddingHorizontal: 10, backgroundColor: colors.wood },
  hit: { backgroundColor: '#23652F' },
  miss: { backgroundColor: '#7A3E1A' },
  message: { fontFamily: fonts.strong, color: colors.cream, fontSize: 15, lineHeight: 20, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  side: { flex: 1, gap: 5 },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
    fontFamily: fonts.strong,
    color: colors.cream,
    fontSize: 14,
    lineHeight: 19,
  },
  count: { fontFamily: fonts.body, color: colors.cream, fontSize: 13, lineHeight: 17 },
  found: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  chip: { padding: 4, borderRadius: 6, backgroundColor: colors.sand, opacity: 0.4 },
  chipFound: { opacity: 1, backgroundColor: '#8FA868' },
});
