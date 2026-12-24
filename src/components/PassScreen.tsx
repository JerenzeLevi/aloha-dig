import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import type { Match, PlayerId } from '@/game/types';
import { Flower } from './ItemArt';
import { Body, Button, Panel, Screen, Title } from './ui';

/** Shows no board information at all. Used before planting, and before digging starts or resumes. */
export function PassScreen({
  match,
  to,
  next,
  onReady,
  onPause,
}: {
  match: Match;
  to: PlayerId;
  next: 'planting' | 'digging';
  onReady: () => void;
  onPause: () => void;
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
        <Body style={styles.center}>
          {next === 'planting' ? 'Hand the phone to' : 'Put the phone between you. First to dig:'}
        </Body>
        <Title numberOfLines={1} adjustsFontSizeToFit>
          {name}
        </Title>
        <Body style={styles.center}>
          {next === 'planting'
            ? `Time to bury your items. ${rival}, no peeking!`
            : 'You can both watch both beaches. Hit something to dig again. Hit sand and the turn switches by itself.'}
        </Body>
        <Button label={next === 'planting' ? `I’m ${name}, ready!` : 'Start digging!'} sound="start" onPress={onReady} />
        <Button label="Pause" icon="pause" kind="quiet" compact onPress={onPause} />
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  flower: { alignItems: 'center' },
});
