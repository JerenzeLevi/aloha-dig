import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

import { DiggingScreen } from '@/components/DiggingScreen';
import { FinishedScreen } from '@/components/FinishedScreen';
import { PassScreen } from '@/components/PassScreen';
import { PlantingScreen } from '@/components/PlantingScreen';
import { PauseMenu } from '@/components/PauseMenu';
import type { Match } from '@/game/types';
import { useGame } from '@/state/MatchProvider';
import { quitApp } from '@/state/quit';

export default function MatchScreen() {
  const router = useRouter();
  const { match, dispatch } = useGame();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(true);
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!match) return <Redirect href="/" />;

  const leave = () => {
    setPaused(false);
    router.dismissTo('/');
  };
  return (
    <>
      <Phase match={match} onPause={() => setPaused(true)} onReady={() => dispatch({ type: 'ready' })} />
      <PauseMenu
        visible={paused}
        onResume={() => setPaused(false)}
        onHome={leave}
        onQuit={() => {
          // Go home first, so reopening the app never shows someone's beach.
          leave();
          quitApp();
        }}
      />
    </>
  );
}

function Phase({ match, onPause, onReady }: { match: Match; onPause: () => void; onReady: () => void }) {
  const { phase } = match;
  switch (phase.type) {
    case 'handoff':
      return <PassScreen match={match} to={phase.to} next={phase.next} onReady={onReady} onPause={onPause} />;
    case 'planting':
      return <PlantingScreen key={phase.player} match={match} player={phase.player} onPause={onPause} />;
    case 'digging':
      return <DiggingScreen match={match} player={phase.player} onPause={onPause} />;
    case 'finished':
      return <FinishedScreen match={match} challenge={phase.challenge} />;
  }
}
