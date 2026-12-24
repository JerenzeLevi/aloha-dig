import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FlipInEasyY } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import type { CardKind, Challenge, Match } from '@/game/types';
import { cardText, dealCards } from '@/party/deck';
import { useGame } from '@/state/MatchProvider';
import { colors, fonts } from '@/theme';
import { Flower } from './ItemArt';
import { Body, Button, Panel, Screen, Title } from './ui';

export function TruthOrDare({
  match,
  challenge,
  winner,
  loser,
}: {
  match: Match;
  challenge: Challenge;
  winner: string;
  loser: string;
}) {
  const { dispatch, feedback } = useGame();
  const deal = (kind: CardKind) => dispatch({ type: 'dealCards', kind, ...dealCards(kind, match.usedCards) });

  return (
    <Screen scene="sunset" lanterns center>
      {challenge.stage === 'choose' && (
        <Panel>
          <Title>{loser}, choose</Title>
          <Body style={styles.center}>Losing has a price. Which will it be?</Body>
          <Button label="Truth" sound="card" onPress={() => deal('truth')} />
          <Button label="Dare" kind="bamboo" sound="card" onPress={() => deal('dare')} />
        </Panel>
      )}

      {challenge.stage === 'pick' && (
        <Panel>
          <Title>Pick a {challenge.kind}</Title>
          <View style={styles.cards}>
            {challenge.options.map((cardId, index) => (
              <Pressable
                key={cardId}
                role="button"
                aria-label={`Card ${index + 1}`}
                onPress={() => {
                  feedback('card');
                  dispatch({ type: 'pickCard', cardId });
                }}
                style={({ pressed }) => [styles.cardBack, pressed && styles.pressed]}>
                <Svg width="100%" height={70} viewBox="0 0 100 100">
                  <Flower x={50} y={52} size={46} color={index === 1 ? colors.lantern : undefined} />
                </Svg>
              </Pressable>
            ))}
          </View>
          <Body style={styles.center}>No peeking. Whatever you tap is yours.</Body>
        </Panel>
      )}

      {(challenge.stage === 'card' || challenge.stage === 'skip') && (
        <Animated.View key={challenge.cardId} entering={FlipInEasyY.duration(450)} style={styles.card}>
          <Text style={styles.kind}>{challenge.kind === 'truth' ? 'Truth' : 'Dare'}</Text>
          <Text style={styles.cardText}>{cardText(challenge.kind, challenge.cardId)}</Text>
        </Animated.View>
      )}

      {challenge.stage === 'card' && (
        <>
          <Button label="Done!" sound="found" onPress={() => dispatch({ type: 'finishChallenge', skipped: false })} />
          <Button label={`Ask ${winner} to skip`} kind="bamboo" onPress={() => dispatch({ type: 'askSkip' })} />
        </>
      )}

      {challenge.stage === 'skip' && (
        <Panel>
          <Body style={styles.center}>
            {winner}, it’s your call. {loser} can try to bargain with you.
          </Body>
          <Button label="Allow skip" onPress={() => dispatch({ type: 'finishChallenge', skipped: true })} />
          <Button label="Swap card" kind="bamboo" sound="card" onPress={() => deal(challenge.kind)} />
          <Button label="No skip" kind="quiet" onPress={() => dispatch({ type: 'refuseSkip' })} />
        </Panel>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  cards: { flexDirection: 'row', gap: 10 },
  cardBack: {
    flex: 1,
    height: 136,
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 4,
    borderColor: colors.bamboo,
    backgroundColor: colors.jungleDark,
  },
  pressed: { transform: [{ translateY: -6 }] },
  card: {
    minHeight: 220,
    padding: 22,
    gap: 14,
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 6,
    borderColor: colors.hibiscus,
    backgroundColor: colors.cream,
  },
  kind: { fontFamily: fonts.title, color: colors.hibiscus, fontSize: 28, lineHeight: 46, textAlign: 'center' },
  cardText: { fontFamily: fonts.strong, color: colors.ink, fontSize: 21, lineHeight: 29, textAlign: 'center' },
});
