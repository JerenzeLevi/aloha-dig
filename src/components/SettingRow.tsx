import { StyleSheet, Switch, View } from 'react-native';

import { useGame } from '@/state/MatchProvider';
import { colors } from '@/theme';
import { Body } from './ui';

export function SettingRow({
  label,
  detail,
  value,
  onChange,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { feedback } = useGame();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Body>{label}</Body>
        {detail && <Body style={styles.detail}>{detail}</Body>}
      </View>
      <Switch
        aria-label={label}
        value={value}
        onValueChange={(next) => {
          feedback(next ? 'on' : 'off');
          onChange(next);
        }}
        trackColor={{ false: '#7A5A48', true: colors.jungle }}
        thumbColor={colors.cream}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  text: { flex: 1 },
  detail: { color: colors.muted, fontSize: 14, lineHeight: 19 },
});
