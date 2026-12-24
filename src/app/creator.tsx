import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Body, Button, Panel, Screen, Title } from '@/components/ui';
import { creator } from '@/config/creator';
import { colors } from '@/theme';

export default function Creator() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const { links } = creator;

  const open = (url: string) => {
    setFailed(false);
    Linking.openURL(url).catch(() => setFailed(true));
  };

  return (
    <Screen scene="sunset" lanterns center>
      <Title>About the creator</Title>
      <Panel>
        <View style={styles.intro}>
          <Image source={require('@/assets/images/creator.jpg')} style={styles.photo} alt={creator.name} />
          <View style={styles.names}>
            <Title style={styles.name}>{creator.name}</Title>
            <Body style={styles.role}>{creator.title}</Body>
            <Body style={styles.role}>{creator.year}</Body>
          </View>
        </View>
        <Body>{creator.motto}</Body>
        <Body>
          Aloha Dig is a personal project, made for friends sharing one phone and a little beach
          rivalry. Still learning, still building.
        </Body>
      </Panel>
      <Panel>
        <Title style={styles.name}>Inspiration</Title>
        <Body>{creator.inspiration}</Body>
      </Panel>
      <Panel>
        <Body style={styles.center}>
          Having fun? A star, a follow or a coffee helps me keep making games. Mahalo!
        </Body>
        <Button label="Star this game on GitHub" icon="star" onPress={() => open(links.star)} />
        <Button label="Follow me on GitHub" icon="person" kind="bamboo" onPress={() => open(links.follow)} />
        {links.coffee !== null && (
          <Button label="Buy me a coffee" icon="coffee" kind="bamboo" onPress={() => open(links.coffee!)} />
        )}
        <Button label="See my portfolio" icon="globe" kind="quiet" onPress={() => open(links.portfolio)} />
        {failed && (
          <Body aria-live="polite" style={[styles.center, styles.error]}>
            That link could not open. Check your connection and try again.
          </Body>
        )}
      </Panel>
      <Button label="Back" kind="bamboo" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 96, height: 96, borderRadius: 48, borderWidth: 4, borderColor: colors.bamboo },
  names: { flex: 1 },
  name: { fontSize: 25, lineHeight: 40, textAlign: 'left' },
  role: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  center: { textAlign: 'center' },
  error: { color: colors.lantern },
});
