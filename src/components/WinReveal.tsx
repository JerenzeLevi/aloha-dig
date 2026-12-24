import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { isHit } from '@/game/board';
import { TOTAL_ITEM_TILES } from '@/game/items';
import { otherPlayer, targetBeach } from '@/game/matchReducer';
import type { Match, PlayerId } from '@/game/types';
import { colors, fonts } from '@/theme';
import { useBoardSize } from '@/theme/useBoardSize';
import { Board } from './Board';
import { FallingPetals } from './Motion';
import { Button, Screen, Title } from './ui';

/** Long enough that a tap meant for the digging screen cannot skip the win. */
const LOCKED_FOR_MS = 1500;

/** Keeps the board in view after the winning dig, so the match never seems to just stop. */
export function WinReveal({ match, winner, onDone }: { match: Match; winner: PlayerId; onDone: () => void }) {
  const boardSize = useBoardSize();
  const [locked, setLocked] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLocked(false), LOCKED_FOR_MS);
    return () => clearTimeout(timer);
  }, []);

  const { name, digs } = match.players[winner];
  const rival = match.players[otherPlayer(winner)].name;
  const beach = targetBeach(match, winner);
  return (
    <View style={styles.fill}>
      <Screen>
        <Title numberOfLines={1} adjustsFontSizeToFit>
          {name} wins!
        </Title>
        <View style={styles.banner}>
          <Text aria-live="polite" style={styles.message}>
            All {TOTAL_ITEM_TILES} tiles found! Every item on {rival}’s beach is dug up.
          </Text>
        </View>
        <Board label={`${rival}’s beach`} size={boardSize} items={beach} marks={new Map(digs.map((tile) => [tile, isHit(beach, tile) ? 'hit' : 'miss'] as const))} latest={digs[digs.length - 1]} />
        <Button label="See the results" disabled={locked} onPress={onDone} />
      </Screen>
      <FallingPetals />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  banner: { borderRadius: 10, paddingVertical: 7, paddingHorizontal: 10, backgroundColor: '#23652F' },
  message: { fontFamily: fonts.strong, color: colors.cream, fontSize: 15, lineHeight: 20, textAlign: 'center' },
});
