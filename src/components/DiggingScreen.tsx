import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TOTAL_ITEM_TILES, itemById } from '@/game/items';
import { foundItems, isHit } from '@/game/board';
import { isTurnOver, lastDigResult, otherPlayer, targetBeach, winnerOf } from '@/game/matchReducer';
import type { Match, PlayerId } from '@/game/types';
import { useGame } from '@/state/MatchProvider';
import { colors, fonts } from '@/theme';
import { useBoardSize } from '@/theme/useBoardSize';
import { Board } from './Board';
import { GameHeader } from './GameHeader';
import { ItemTray } from './ItemTray';
import { Button, Screen } from './ui';

export function DiggingScreen({
  match,
  player,
  onLeave,
}: {
  match: Match;
  player: PlayerId;
  onLeave: () => void;
}) {
  const { dispatch, feedback } = useGame();
  const boardSize = useBoardSize();
  const [aim, setAim] = useState<number | null>(null);

  const { name, digs } = match.players[player];
  const rival = match.players[otherPlayer(player)].name;
  const beach = targetBeach(match, player);
  const found = foundItems(beach, digs);
  const marks = new Map(digs.map((tile) => [tile, isHit(beach, tile) ? 'hit' : 'miss'] as const));
  const hits = [...marks.values()].filter((mark) => mark === 'hit').length;
  const result = lastDigResult(match);
  const turnOver = isTurnOver(match);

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
    if (turnOver) return 'Just sand! Your turn is over.';
    if (result?.completed) return `You dug up the ${itemById(result.completed).name.toLowerCase()}! Dig again.`;
    if (result?.hit) return 'You hit something! Dig again.';
    return 'Tap a tile to aim, then dig.';
  })();

  return (
    <Screen>
      <GameHeader
        player={player}
        title={`${name} is digging`}
        detail={`${rival}’s beach · ${hits} of ${TOTAL_ITEM_TILES} tiles found`}
        progress={hits / TOTAL_ITEM_TILES}
        onLeave={onLeave}
      />
      <View style={[styles.banner, result && (result.hit ? styles.hit : styles.miss)]}>
        <Text aria-live="polite" style={styles.message}>
          {message}
        </Text>
      </View>
      <Board
        label={`${rival}’s beach`}
        size={boardSize}
        items={beach.filter((placement) => found.includes(placement.id))}
        marks={marks}
        aim={aim}
        latest={result?.tile}
        onPressTile={turnOver ? undefined : setAim}
      />
      <ItemTray done={found} doneLabel="found" />
      {turnOver ? (
        <Button
          label={`Pass to ${rival}`}
          kind="bamboo"
          icon="pass"
          silent
          onPress={() => {
            feedback('pass');
            dispatch({ type: 'endTurn' });
          }}
        />
      ) : (
        <Button label="Dig!" icon="shovel" silent disabled={aim === null} onPress={dig} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: 10, paddingVertical: 7, paddingHorizontal: 10, backgroundColor: colors.wood },
  hit: { backgroundColor: '#23652F' },
  miss: { backgroundColor: '#7A3E1A' },
  message: { fontFamily: fonts.strong, color: colors.cream, fontSize: 15, lineHeight: 20, textAlign: 'center' },
});
