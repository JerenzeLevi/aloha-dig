import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Body, Button, ConfirmDialog, IconButton, Screen, Wordmark } from '@/components/ui';
import { useGame } from '@/state/MatchProvider';
import { CAN_QUIT, quitApp } from '@/state/quit';
import { colors } from '@/theme';

export default function Home() {
  const router = useRouter();
  const { match, resumeMatch } = useGame();
  const [confirming, setConfirming] = useState(false);
  const [quitting, setQuitting] = useState(false);

  return (
    <Screen scene="sunset" lanterns>
      <View style={styles.top}>
        <Wordmark size={64} />
        <Body style={styles.tagline}>Bury your treasures. Dig up theirs.</Body>
      </View>
      <View style={styles.menu}>
        {match && (
          <Button
            icon="play"
            label={`Resume: ${match.players[0].name} vs ${match.players[1].name}`}
            onPress={() => {
              resumeMatch();
              router.push('/match');
            }}
          />
        )}
        <Button
          label="New game"
          icon="shovel"
          kind={match ? 'bamboo' : 'primary'}
          onPress={() => (match ? setConfirming(true) : router.push('/setup'))}
        />
        <View style={styles.row}>
          <IconButton icon="book" label="Rules" name="How to play" onPress={() => router.push('/how-to-play')} />
          <IconButton icon="sliders" label="Settings" name="Settings" onPress={() => router.push('/settings')} />
          <IconButton icon="person" label="Creator" name="About the creator" onPress={() => router.push('/creator')} />
          {CAN_QUIT && <IconButton icon="quit" label="Quit" name="Quit the app" onPress={() => setQuitting(true)} />}
        </View>
      </View>
      <ConfirmDialog
        visible={confirming}
        title="Start over?"
        message="Starting a new game replaces the one you saved."
        confirmLabel="New game"
        cancelLabel="Keep saved game"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          router.push('/setup');
        }}
      />
      <ConfirmDialog
        visible={quitting}
        title="Leaving the beach?"
        message={match ? 'Your game is saved for next time.' : 'Come back soon. Mahalo for playing!'}
        confirmLabel="Quit"
        cancelLabel="Stay"
        onCancel={() => setQuitting(false)}
        onConfirm={() => {
          setQuitting(false);
          quitApp();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flex: 1, justifyContent: 'flex-start' },
  tagline: {
    textAlign: 'center',
    fontSize: 17,
    textShadowColor: colors.ink,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  menu: { gap: 16, paddingBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-evenly' },
});
