import { createContext, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme';
import { Fireflies } from './Motion';
import { BarInterior, JungleFloor, SunsetScene, ThatchRoof, roofHeight } from './Scenery';

export interface Look {
  /** Left out for the bamboo wall behind the boards. */
  scene?: 'sunset' | 'lagoon';
  lanterns?: boolean;
}

/** True inside a SharedBackdrop, where screens must not draw scenery of their own. */
export const SceneryIsShared = createContext(false);

/** The scenery of a single screen. */
export function Backdrop({ scene, lanterns }: Look) {
  return (
    <View style={styles.layer} aria-hidden>
      {scene ? <SunsetScene sky={scene} /> : <BarInterior />}
      <JungleFloor dim={!scene} />
      {scene && <Fireflies />}
      <Roof lanterns={lanterns} />
    </View>
  );
}

function Roof({ lanterns }: { lanterns?: boolean }) {
  const { top } = useSafeAreaInsets();
  return (
    <>
      <View style={[styles.roofBar, { height: top }]} />
      <ThatchRoof lanterns={lanterns} />
    </>
  );
}

/** Room for the roof above a screen's content. */
export function RoofSpace({ lanterns }: { lanterns?: boolean }) {
  return <View style={{ height: useSafeAreaInsets().top + roofHeight(lanterns) }} />;
}

const LAYERS = [
  { id: 'bar' },
  { id: 'sunset', scene: 'sunset', lanterns: true },
  { id: 'lagoon', scene: 'lagoon', lanterns: true },
] as const satisfies readonly (Look & { id: string })[];

/** Time between preparing one hidden layer and the next, so the phone never does it all at once. */
const PREPARE_EVERY_MS = 700;

/**
 * Scenery that stays in place while the screens in front of it change. Android draws a full-screen
 * picture on the main thread, which stutters, so every layer is drawn once and then only shown or
 * hidden.
 */
export function SharedBackdrop({ scene, children }: Pick<Look, 'scene'> & { children: ReactNode }) {
  const shown = scene ?? 'bar';
  const [ready, setReady] = useState<readonly string[]>([shown]);
  if (!ready.includes(shown)) setReady([...ready, shown]);

  useEffect(() => {
    const next = LAYERS.find(({ id }) => !ready.includes(id));
    if (!next) return;
    const timer = setTimeout(() => setReady([...ready, next.id]), PREPARE_EVERY_MS);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <SceneryIsShared value={true}>
      <View style={styles.screen}>
        {LAYERS.map(
          ({ id, ...look }) =>
            ready.includes(id) && (
              <View key={id} style={[styles.layer, id !== shown && styles.hidden]}>
                <Backdrop {...look} />
              </View>
            )
        )}
        {children}
      </View>
    </SceneryIsShared>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' },
  // Not display: none, which would throw the finished drawing away.
  hidden: { opacity: 0 },
  roofBar: { backgroundColor: colors.bambooDark },
});
