import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { BackgroundMusic } from '@/components/BackgroundMusic';
import { LoadingScreen } from '@/components/LoadingScreen';
import { MatchProvider, useGame } from '@/state/MatchProvider';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <MatchProvider>
        <StatusBar style="light" />
        <App />
      </MatchProvider>
    </GestureHandlerRootView>
  );
}

function App() {
  const { loaded } = useGame();
  const [fontsLoaded, fontError] = useFonts({ Pacifico_400Regular, Nunito_700Bold, Nunito_900Black });
  const [introDone, setIntroDone] = useState(false);
  const ready = loaded && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  if (!introDone) return <LoadingScreen onDone={() => setIntroDone(true)} />;
  return (
    <>
    <BackgroundMusic />
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: colors.night },
      }}>
      <Stack.Screen name="match" options={{ gestureEnabled: false }} />
    </Stack>
    </>
  );
}
