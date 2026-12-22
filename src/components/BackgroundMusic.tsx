import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useGame } from '@/state/MatchProvider';
import { setMusic } from '@/state/music';

/** Keeps the right song playing, and goes quiet when the app is not on screen. */
export function BackgroundMusic() {
  const { prefs } = useGame();
  const path = usePathname();
  const [active, setActive] = useState(true);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setActive(state === 'active'));
    return () => subscription.remove();
  }, []);

  const scene = !prefs.music || !active ? null : path === '/match' ? 'game' : 'menu';
  useEffect(() => {
    setMusic(scene).catch(() => {});
  }, [scene]);

  return null;
}
