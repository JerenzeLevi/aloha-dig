import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Height the planting screen needs around its board. */
const CONTROLS_HEIGHT = 340;

/** As wide as the phone allows, but short screens keep their buttons in view. */
export function useBoardSize() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const roomBelow = height - insets.top - insets.bottom - CONTROLS_HEIGHT;
  return Math.max(260, Math.min(width - 16, 440, roomBelow));
}
