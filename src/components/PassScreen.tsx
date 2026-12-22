import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import type { Match, PlayerId } from '@/game/types';
import { Flower } from './ItemArt';
import { Body, Button, Panel, Screen, Title } from './ui';

/** Shows no board information at all, so it is safe while the phone changes hands. */
export function PassScreen({
  match,
  to,
  next,
  onReady,
}: {
  match: Match;
  to: PlayerId;
  next: 'planting' | 'digging';
  onReady: () => void;
}) {
  const name = match.players[to].name;
  const rival = match.players[to === 0 ? 1 : 0].name;
  return (
    <Screen scene={to === 0 ? 'sunset' : 'lagoon'} lanterns center>
      <Panel>
        <View style={styles.flower}>
          <Svg width={76} height={76} viewBox="0 0 100 100">
            <Flower x={50} y={52} size={48} />
          </Svg>
        </View>
        <Body style={styles.center}>Hand the phone to</Body>
        <Title numberOfLines={1} adjustsFontSizeToFit>
          {name}
        </Title>
        <Body style={styles.center}>
          {next === 'planting'
            ? `Time to bury your items. ${rival}, no peeking!`
            : `Your turn to dig up ${rival}’s beach.`}
        </Body>
        <Button label={`I’m ${name}, ready!`} onPress={onReady} />
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  flower: { alignItems: 'center' },
});
