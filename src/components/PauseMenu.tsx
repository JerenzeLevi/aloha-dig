import { Modal, StyleSheet, View } from 'react-native';

import { useGame } from '@/state/MatchProvider';
import { CAN_QUIT } from '@/state/quit';
import { SettingRow } from './SettingRow';
import { Body, Button, Panel, Title } from './ui';

export function PauseMenu({
  visible,
  onResume,
  onHome,
  onQuit,
}: {
  visible: boolean;
  onResume: () => void;
  onHome: () => void;
  onQuit: () => void;
}) {
  const { prefs, updatePrefs } = useGame();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onResume}>
      {/* Solid, so nobody can study a beach while the game is paused. */}
      <View style={styles.backdrop}>
        <View style={styles.menu}>
          <Panel>
            <Title style={styles.title}>Paused</Title>
            <Button label="Resume" icon="play" onPress={onResume} />
            <SettingRow label="Music" value={prefs.music} onChange={(music) => updatePrefs({ music })} />
            <SettingRow label="Sound effects" value={prefs.sound} onChange={(sound) => updatePrefs({ sound })} />
            <Button label="Home" icon="home" kind="bamboo" onPress={onHome} />
            {CAN_QUIT && <Button label="Quit app" icon="quit" kind="quiet" onPress={onQuit} />}
            <Body style={styles.note}>Your game is saved. Resume it any time from the home screen.</Body>
          </Panel>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: 'rgba(15, 6, 4, 0.97)' },
  menu: { width: '100%', maxWidth: 380 },
  title: { fontSize: 30, lineHeight: 48 },
  note: { textAlign: 'center', fontSize: 14, lineHeight: 19 },
});
