import Constants from 'expo-constants';
import { useRouter } from 'expo-router';

import { SettingRow } from '@/components/SettingRow';
import { Body, Button, Panel, Screen, Title } from '@/components/ui';
import { useGame } from '@/state/MatchProvider';

export default function Settings() {
  const router = useRouter();
  const { prefs, updatePrefs } = useGame();
  return (
    <Screen scene="sunset" center>
      <Title>Settings</Title>
      <Panel>
        <SettingRow
          label="Music"
          detail="Island tunes in the background."
          value={prefs.music}
          onChange={(music) => updatePrefs({ music })}
        />
        <SettingRow
          label="Sound effects"
          detail="Taps, digging, finds and the winning tune."
          value={prefs.sound}
          onChange={(sound) => updatePrefs({ sound })}
        />
        <SettingRow
          label="Vibration"
          detail="A bump when you dig or hit something."
          value={prefs.vibration}
          onChange={(vibration) => updatePrefs({ vibration })}
        />
      </Panel>
      <Button label="About the creator" onPress={() => router.push('/creator')} />
      <Button label="Back" kind="bamboo" onPress={() => router.dismissTo('/')} />
      <Body style={{ textAlign: 'center', fontSize: 13 }}>Version {Constants.expoConfig?.version}</Body>
    </Screen>
  );
}
