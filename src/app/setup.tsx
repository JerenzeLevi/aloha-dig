import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { SettingRow } from '@/components/SettingRow';
import { Body, Button, Panel, Screen, Title } from '@/components/ui';
import { useGame } from '@/state/MatchProvider';
import { colors, fonts } from '@/theme';

export default function Setup() {
  const router = useRouter();
  const { prefs, startMatch } = useGame();
  const [first, setFirst] = useState(prefs.names[0]);
  const [second, setSecond] = useState(prefs.names[1]);
  const [truthOrDare, setTruthOrDare] = useState(prefs.truthOrDare);

  const names: [string, string] = [first.trim(), second.trim()];
  const shown = [names[0] || 'Player 1', names[1] || 'Player 2'];
  const same = shown[0].toLowerCase() === shown[1].toLowerCase();

  return (
    <Screen center scene="sunset">
      <Title>Who’s playing?</Title>
      <Panel>
        <NameField label="First player" value={first} onChange={setFirst} placeholder="Player 1" />
        <NameField label="Second player" value={second} onChange={setSecond} placeholder="Player 2" />
        {same && <Body style={styles.error}>Use two different names so you know whose turn it is.</Body>}
        <SettingRow
          label="Truth or Dare"
          detail="The loser picks a card after each game."
          value={truthOrDare}
          onChange={setTruthOrDare}
        />
      </Panel>
      <Button
        label="Start"
        sound="start"
        disabled={same}
        onPress={() => {
          startMatch(names, truthOrDare);
          router.replace('/match');
        }}
      />
      <Button label="Back" kind="bamboo" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

function NameField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const { feedback } = useGame();
  return (
    <View style={styles.field}>
      <Body>{label}</Body>
      <TextInput
        aria-label={label}
        value={value}
        onChangeText={onChange}
        onFocus={() => feedback('tap')}
        placeholder={placeholder}
        placeholderTextColor="#7A5A38"
        maxLength={12}
        autoCorrect={false}
        autoCapitalize="words"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontFamily: fonts.strong,
    fontSize: 18,
  },
  error: { color: colors.lantern, fontSize: 14, lineHeight: 19 },
});
