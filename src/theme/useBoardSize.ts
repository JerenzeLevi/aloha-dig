import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Height the planting screen needs around its board. Its toolbar is taller on tall phones. */
const CONTROLS_HEIGHT = 340;
const TALL_CONTROLS_HEIGHT = 386;

/** Tall phones have room for icons above the toolbar labels. */
export const isTall = (height: number) => height >= 760;

/** As wide as the phone allows, but short screens keep their buttons in view. */
export function useBoardSize() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const roomBelow = height - insets.top - insets.bottom - (isTall(height) ? TALL_CONTROLS_HEIGHT : CONTROLS_HEIGHT);
  return Math.max(260, Math.min(width - 16, 440, roomBelow));
}
