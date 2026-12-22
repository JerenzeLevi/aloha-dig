import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme';

// Reanimated skips these animations when the phone asks for reduced motion.

/** Runs from 0 to 1 again and again, optionally back and forth. */
function useLoop(duration: number, delay = 0, reverse = true) {
  const value = useSharedValue(0);
  useEffect(() => {
    value.set(
      withDelay(
        delay,
        withRepeat(
          withTiming(1, { duration, easing: reverse ? Easing.inOut(Easing.sin) : Easing.linear }),
          -1,
          reverse
        )
      )
    );
  }, [value, duration, delay, reverse]);
  return value;
}

/** Hangs from its top edge and swings gently, like a lantern in a breeze. */
export function Sway({
  children,
  degrees,
  duration,
  style,
}: {
  children: ReactNode;
  degrees: number;
  duration: number;
  style?: ViewStyle;
}) {
  const value = useLoop(duration);
  const swing = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(value.get() * 2 - 1) * degrees}deg` }],
  }));
  return <Animated.View style={[styles.hang, style, swing]}>{children}</Animated.View>;
}

function Firefly({ x, y, index }: { x: number; y: number; index: number }) {
  const value = useLoop(2300 + index * 370, index * 260);
  const glow = useAnimatedStyle(() => ({
    opacity: 0.1 + value.get() * 0.8,
    transform: [{ translateX: value.get() * (index % 2 ? 16 : -16) }, { translateY: value.get() * -26 }],
  }));
  return <Animated.View style={[styles.firefly, { left: `${x}%`, top: `${y}%` }, glow]} />;
}

const FIREFLIES = [[12, 66], [27, 78], [44, 70], [61, 83], [74, 68], [88, 77], [35, 90], [82, 92]];

export function Fireflies() {
  return (
    <View style={styles.layer} aria-hidden>
      {FIREFLIES.map(([x, y], index) => (
        <Firefly key={index} x={x} y={y} index={index} />
      ))}
    </View>
  );
}

function Petal({ index, height }: { index: number; height: number }) {
  const value = useLoop(5200 + (index % 5) * 900, index * 330, false);
  const fall = useAnimatedStyle(() => {
    const t = value.get();
    return {
      opacity: t === 0 ? 0 : 1,
      transform: [
        { translateY: -40 + t * (height + 80) },
        { translateX: Math.sin(t * 9 + index) * 26 },
        { rotate: `${t * 520 + index * 40}deg` },
      ],
    };
  });
  const color = [colors.hibiscusLight, colors.lantern, colors.cream][index % 3];
  return (
    <Animated.View
      style={[styles.petal, { left: `${(index * 37) % 100}%`, backgroundColor: color }, fall]}
    />
  );
}

/** Flower petals drifting down, for the winner. */
export function FallingPetals() {
  const { height } = useWindowDimensions();
  return (
    <View style={[styles.layer, styles.clip]} aria-hidden>
      {Array.from({ length: 16 }, (_, index) => (
        <Petal key={index} index={index} height={height} />
      ))}
    </View>
  );
}

function Grain({ index, size, color }: { index: number; size: number; color: string }) {
  const value = useSharedValue(0);
  useEffect(() => {
    value.set(withTiming(1, { duration: 620, easing: Easing.out(Easing.quad) }));
  }, [value]);
  const angle = (index / 10) * Math.PI * 2 + 0.3;
  const reach = size * (index % 2 ? 1.5 : 1.05);
  const fly = useAnimatedStyle(() => {
    const t = value.get();
    return {
      opacity: 1 - t,
      transform: [
        { translateX: Math.cos(angle) * reach * t },
        { translateY: Math.sin(angle) * reach * t - Math.sin(t * Math.PI) * size * 0.5 },
        { rotate: `${t * 200}deg` },
      ],
    };
  });
  const width = size * (index % 3 ? 0.16 : 0.24);
  return (
    <Animated.View
      style={[styles.grain, { width, height: width * 1.3, borderRadius: width, backgroundColor: color }, fly]}
    />
  );
}

/** Sand (or petals, for a hit) thrown up from a freshly dug tile. */
export function DigBurst({ size, hit }: { size: number; hit: boolean }) {
  const palette = hit ? [colors.hibiscusLight, colors.lantern, colors.cream] : ['#F3D9A8', '#B98238', '#8A5A2E'];
  return (
    <View style={[styles.burst, { width: size, height: size }]} aria-hidden>
      {Array.from({ length: 10 }, (_, index) => (
        <Grain key={index} index={index} size={size} color={palette[index % 3]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hang: { transformOrigin: 'top' },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' },
  clip: { overflow: 'hidden' },
  firefly: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FFE79A',
    boxShadow: '0 0 9px 3px rgba(255, 205, 90, 0.75)',
  },
  petal: { position: 'absolute', width: 12, height: 17, borderTopLeftRadius: 12, borderBottomRightRadius: 12, borderTopRightRadius: 4, borderBottomLeftRadius: 4 },
  burst: { alignItems: 'center', justifyContent: 'center' },
  grain: { position: 'absolute' },
});
