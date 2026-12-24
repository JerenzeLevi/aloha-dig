import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type TextProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGame } from '@/state/MatchProvider';
import type { FeedbackKind } from '@/state/feedback';
import { colors, fonts } from '@/theme';
import { Icon, type IconName } from './Icon';
import { FallingPetals, Fireflies } from './Motion';
import { BarInterior, JungleFloor, SunsetScene, ThatchRoof } from './Scenery';

export function Screen({
  children,
  scene,
  lanterns = false,
  center = false,
  petals = false,
}: {
  children: ReactNode;
  scene?: 'sunset' | 'lagoon';
  lanterns?: boolean;
  center?: boolean;
  petals?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const short = useWindowDimensions().height < 720;
  return (
    <View style={styles.screen}>
      {scene ? <SunsetScene sky={scene} /> : <BarInterior />}
      <JungleFloor dim={!scene} />
      {scene && <Fireflies />}
      {petals && <FallingPetals />}
      <View style={[styles.roofBar, { height: insets.top }]} />
      <ThatchRoof lanterns={lanterns} />
      <ScrollView
        style={lanterns ? styles.underLanterns : styles.underRoof}
        contentContainerStyle={[
          styles.content,
          center && styles.center,
          short && styles.short,
          { paddingBottom: insets.bottom + (short ? 6 : 12) },
        ]}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

export const Title = ({ style, ...props }: TextProps) => (
  <Text role="heading" style={[styles.title, style]} {...props} />
);
/** The game's name with a chunky retro edge. */
export const Wordmark = ({ size }: { size: number }) => {
  const text = [styles.title, styles.wordmark, { fontSize: size, lineHeight: size * 1.7 }];
  return (
    <View>
      <Text aria-hidden style={[text, styles.wordEdge, { top: size * 0.075 }]}>
        Aloha Dig
      </Text>
      <Text role="heading" style={text}>
        Aloha Dig
      </Text>
    </View>
  );
};

export const Body = ({ style, ...props }: TextProps) => (
  <Text style={[styles.body, style]} {...props} />
);

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
  compact = false,
  grow = false,
  silent = false,
  sound = 'tap',
  icon,
  stacked = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'bamboo' | 'quiet';
  disabled?: boolean;
  compact?: boolean;
  grow?: boolean;
  /** For buttons whose action already makes its own sound. */
  silent?: boolean;
  sound?: FeedbackKind;
  icon?: IconName;
  /** Icon above the label, for toolbars. */
  stacked?: boolean;
}) {
  const { feedback } = useGame();
  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => {
        if (!silent) feedback(sound);
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { borderColor: disabled ? '#2A150E' : EDGE[kind] },
        compact && styles.compact,
        stacked && styles.stacked,
        grow && styles.grow,
        pressed && styles.pressed,
      ]}>
      <LinearGradient colors={disabled ? ['#4A2B1F', '#3A2017'] : FILL[kind]} style={styles.fill} />
      {!disabled && <View style={[styles.shine, compact && styles.compactShine]} />}
      {icon && (
        <Icon
          name={icon}
          size={compact ? 18 : 22}
          color={disabled ? '#B08A6C' : kind === 'bamboo' ? colors.ink : colors.cream}
        />
      )}
      <Text
        numberOfLines={1}
        style={[
          styles.buttonText,
          compact && styles.compactText,
          stacked && styles.stackedText,
          kind === 'bamboo' && styles.bambooText,
          disabled && styles.disabledText,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A dark wooden sign with a bamboo edge. */
export const Panel = ({ children }: { children: ReactNode }) => (
  <LinearGradient colors={['#4B2417', '#2E140C']} style={styles.panel}>
    {[styles.pinTL, styles.pinTR, styles.pinBL, styles.pinBR].map((corner, i) => (
      <View key={i} style={[styles.pin, corner]} />
    ))}
    {children}
  </LinearGradient>
);

/** Round secondary action with its name underneath. */
export function IconButton({ icon, label, name, onPress }: { icon: IconName; label: string; name: string; onPress: () => void }) {
  const { feedback } = useGame();
  return (
    <Pressable
      role="button"
      aria-label={name}
      onPress={() => {
        feedback('tap');
        onPress();
      }}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <LinearGradient colors={FILL.bamboo} style={styles.disc}>
        <View style={styles.discShine} />
        <Icon name={icon} size={26} color={colors.ink} />
      </LinearGradient>
      <Text style={styles.iconLabel}>{label}</Text>
    </Pressable>
  );
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Panel>
            <Title style={styles.dialogTitle}>{title}</Title>
            <Body style={styles.centerText}>{message}</Body>
            <Button label={cancelLabel} onPress={onCancel} />
            <Button label={confirmLabel} kind="bamboo" onPress={onConfirm} />
          </Panel>
        </View>
      </View>
    </Modal>
  );
}

const FILL = {
  primary: ['#F0465A', '#C9223A', '#A8172E'],
  bamboo: ['#F6D084', '#DDA84E', '#C48A35'],
  quiet: ['#6E3A25', '#54291A'],
} as const;
const EDGE = { primary: '#6E0B1B', bamboo: '#7A4A18', quiet: '#1F0E08' };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  roofBar: { backgroundColor: colors.bambooDark },
  underRoof: { marginTop: -12 },
  underLanterns: { marginTop: -20 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingTop: 14,
    gap: 10,
  },
  short: { gap: 6, paddingTop: 10 },
  center: { justifyContent: 'center' },
  title: {
    fontFamily: fonts.title,
    color: colors.cream,
    fontSize: 32,
    lineHeight: 50,
    textAlign: 'center',
    textShadowColor: colors.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 5,
  },
  body: { fontFamily: fonts.body, color: colors.cream, fontSize: 16, lineHeight: 23 },
  centerText: { textAlign: 'center' },
  button: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    overflow: 'hidden',
  },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  // The glossy highlight of an early-2000s button.
  shine: {
    position: 'absolute',
    top: 3,
    left: 6,
    right: 6,
    height: 17,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.17)',
  },
  compactShine: { height: 14 },
  stacked: { flexDirection: 'column', gap: 1, minHeight: 58 },
  stackedText: { fontSize: 13 },
  iconButton: { alignItems: 'center', gap: 4, minWidth: 76 },
  disc: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#7A4A18',
    overflow: 'hidden',
  },
  discShine: {
    position: 'absolute',
    top: 3,
    width: 42,
    height: 22,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
  },
  iconLabel: {
    paddingHorizontal: 9,
    paddingVertical: 1,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: 'rgba(27, 13, 10, 0.78)',
    fontFamily: fonts.strong,
    color: colors.cream,
    fontSize: 14,
    textShadowColor: colors.ink,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  wordmark: { textShadowRadius: 0, textShadowOffset: { width: 0, height: 0 } },
  wordEdge: { position: 'absolute', left: 0, right: 0, color: '#7C0F20' },
  pin: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: colors.bamboo },
  pinTL: { top: 7, left: 7 },
  pinTR: { top: 7, right: 7 },
  pinBL: { bottom: 7, left: 7 },
  pinBR: { bottom: 7, right: 7 },
  compact: { minHeight: 44, paddingHorizontal: 6, borderRadius: 11, borderBottomWidth: 3 },
  grow: { flex: 1 },
  disabledText: { color: '#B08A6C' },
  pressed: { transform: [{ translateY: 2 }], opacity: 0.88 },
  buttonText: { fontFamily: fonts.strong, color: colors.cream, fontSize: 18 },
  compactText: { fontSize: 15 },
  bambooText: { color: colors.ink },
  panel: {
    borderWidth: 3,
    borderColor: colors.bamboo,
    borderRadius: 18,
    boxShadow: '0 8px 22px rgba(20, 5, 3, 0.45)',
    padding: 18,
    gap: 12,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 6, 4, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: { width: '100%', maxWidth: 380 },
  dialogTitle: { fontSize: 25, lineHeight: 40 },
});
