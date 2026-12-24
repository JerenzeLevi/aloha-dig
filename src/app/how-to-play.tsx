import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ItemArt } from '@/components/ItemArt';
import { Body, Button, Panel, Screen, Title } from '@/components/ui';
import { ITEMS } from '@/game/items';
import { colors } from '@/theme';

const STEPS = [
  'Drag all seven items onto your own beach while the other player looks away. Tap an item to turn it.',
  'Pass the phone so they can bury theirs.',
  'Put the phone between you and dig up each other’s beach. A hit lets you dig again. A miss gives the other player a turn.',
  'Dig up every tile of all seven items first to win.',
];

export default function HowToPlay() {
  const router = useRouter();
  return (
    <Screen scene="sunset">
      <Title>How to play</Title>
      <Panel>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <Body style={styles.number}>{index + 1}</Body>
            <Body style={styles.text}>{step}</Body>
          </View>
        ))}
        <Body>With Truth or Dare on, the loser picks a card. Skipping is up to the winner.</Body>
      </Panel>
      <Panel>
        {ITEMS.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.art}>
              <ItemArt id={item.id} tile={24} />
            </View>
            <Body style={styles.text}>{item.name}</Body>
          </View>
        ))}
      </Panel>
      <Button label="Back" kind="bamboo" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 12 },
  number: { color: colors.lantern, fontSize: 20 },
  text: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { width: 134, alignItems: 'center', paddingVertical: 5, borderRadius: 8, backgroundColor: colors.sand },
});
