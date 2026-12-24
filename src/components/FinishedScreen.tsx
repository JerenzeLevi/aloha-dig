import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { isHit } from '@/game/board';
import { otherPlayer, scoreOf, winnerOf } from '@/game/matchReducer';
import type { Challenge, Match, PlayerId } from '@/game/types';
import { useGame } from '@/state/MatchProvider';
import { colors, fonts } from '@/theme';
import { Board } from './Board';
import { TruthOrDare } from './TruthOrDare';
import { Body, Button, Panel, Screen, Title } from './ui';
import { WinReveal } from './WinReveal';

export function FinishedScreen({ match, challenge }: { match: Match; challenge: Challenge }) {
  const { dispatch, endMatch } = useGame();
  const { width } = useWindowDimensions();
  const [revealed, setRevealed] = useState(false);
  const winner = winnerOf(match);
  if (winner === null) return null;
  if (!revealed && (challenge.stage === 'off' || challenge.stage === 'waiting')) {
    return <WinReveal match={match} winner={winner} onDone={() => setRevealed(true)} />;
  }

  const loser = otherPlayer(winner);
  const names = [match.players[0].name, match.players[1].name] as const;
  const score = scoreOf(match);

  if (['choose', 'pick', 'card', 'skip'].includes(challenge.stage)) {
    return <TruthOrDare match={match} challenge={challenge} winner={names[winner]} loser={names[loser]} />;
  }

  const boardSize = Math.min((Math.min(width, 460) - 24 - 36) / 2, 200);
  return (
    <Screen scene={winner === 0 ? 'sunset' : 'lagoon'} lanterns center petals>
      <Title style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
        {names[winner]} wins!
      </Title>
      <Panel>
        <View style={styles.score}>
          {([0, 1] as const).map((id) => (
            <View key={id} style={styles.column}>
              <Text numberOfLines={1} style={styles.name}>
                {names[id]}
              </Text>
              <Text style={styles.points} aria-label={`${names[id]}: ${score[id]} wins`}>
                {score[id]}
              </Text>
              <Board label={`${names[id]}’s beach`} size={boardSize} items={match.players[id].placements} marks={digMarks(match, id)} />
            </View>
          ))}
        </View>
      </Panel>
      {challenge.stage === 'done' && (
        <Body style={styles.center}>
          {challenge.skipped ? `${names[winner]} let it slide this time.` : `Well played, ${names[loser]}!`}
        </Body>
      )}
      {challenge.stage === 'waiting' ? (
        <Button label={`${names[loser]}: Truth or Dare`} onPress={() => dispatch({ type: 'startChallenge' })} />
      ) : (
        <Button label="Rematch" icon="turn" sound="start" onPress={() => dispatch({ type: 'rematch' })} />
      )}
      <Button label="Home" icon="home" kind="bamboo" onPress={endMatch} />
    </Screen>
  );
}

/** Everything the opponent dug in this player's beach. */
function digMarks(match: Match, owner: PlayerId) {
  const { placements } = match.players[owner];
  return new Map(
    match.players[otherPlayer(owner)].digs.map(
      (tile) => [tile, isHit(placements, tile) ? 'hit' : 'miss'] as const
    )
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 42, lineHeight: 66 },
  center: { textAlign: 'center' },
  score: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -8 },
  column: { alignItems: 'center', width: '49%' },
  name: { fontFamily: fonts.strong, color: colors.cream, fontSize: 15 },
  points: { fontFamily: fonts.strong, color: colors.lantern, fontSize: 30, lineHeight: 40 },
});
