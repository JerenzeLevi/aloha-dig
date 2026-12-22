import { Asset } from 'expo-asset';
import { useEffect, useEffectEvent } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { PLAYLIST } from '@/config/playlist';
import { SOUND_FILES } from '@/state/feedback';
import { colors } from '@/theme';
import { Logo } from './Logo';
import { Wordmark } from './ui';
import { JungleFloor, SunsetScene, ThatchRoof } from './Scenery';

const SHOWN_FOR_MS = 2200;

/** Greets players while the sounds and music are made ready. */
export function LoadingScreen({ onDone }: { onDone: () => void }) {
  const progress = useSharedValue(0);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    let active = true;
    progress.set(withTiming(1, { duration: SHOWN_FOR_MS, easing: Easing.inOut(Easing.quad) }));
    const files = [...SOUND_FILES, ...Object.values(PLAYLIST).flat(), require('@/assets/images/creator.jpg')];
    const wait = new Promise((resolve) => setTimeout(resolve, SHOWN_FOR_MS));
    // A file that fails to load only costs a sound, so it never blocks the game.
    Promise.allSettled([wait, ...files.map((file) => Asset.fromModule(file).downloadAsync())]).then(
      () => active && finish()
    );
    return () => {
      active = false;
    };
  }, [progress]);

  const fill = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  return (
    <View style={styles.screen}>
      <SunsetScene island={false} />
      <JungleFloor />
      <View style={styles.roof}>
        <ThatchRoof lanterns />
      </View>
      <Animated.View entering={ZoomIn.duration(500)}>
        <Logo size={230} />
      </Animated.View>
      <Animated.View entering={FadeInUp.delay(250).duration(450)}>
        <Wordmark size={58} />
      </Animated.View>
      <View role="progressbar" aria-label="Loading" style={styles.bar}>
        <Animated.View style={[styles.fill, fill]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.night },
  roof: { position: 'absolute', top: 0, left: 0, right: 0 },
  bar: {
    width: 220,
    height: 20,
    padding: 3,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: colors.bamboo,
    backgroundColor: colors.wood,
  },
  fill: { height: '100%', borderRadius: 5, backgroundColor: colors.lantern },
});
