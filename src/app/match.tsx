import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

import { DiggingScreen } from '@/components/DiggingScreen';
import { FinishedScreen } from '@/components/FinishedScreen';
import { PassScreen } from '@/components/PassScreen';
import { PlantingScreen } from '@/components/PlantingScreen';
import { ConfirmDialog } from '@/components/ui';
import type { Match } from '@/game/types';
import { useGame } from '@/state/MatchProvider';

export default function MatchScreen() {
  const router = useRouter();
  const { match, dispatch } = useGame();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setLeaving(true);
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!match) return <Redirect href="/" />;

  const onLeave = () => setLeaving(true);
  return (
    <>
      <Phase match={match} onLeave={onLeave} onReady={() => dispatch({ type: 'ready' })} />
      <ConfirmDialog
        visible={leaving}
        title="Leave the beach?"
        message="Your game is saved. Resume it any time from the home screen."
        confirmLabel="Leave"
        cancelLabel="Keep playing"
        onCancel={() => setLeaving(false)}
        onConfirm={() => {
          setLeaving(false);
          router.dismissTo('/');
        }}
      />
    </>
  );
}

function Phase({ match, onLeave, onReady }: { match: Match; onLeave: () => void; onReady: () => void }) {
  const { phase } = match;
  switch (phase.type) {
    case 'handoff':
      return <PassScreen match={match} to={phase.to} next={phase.next} onReady={onReady} />;
    case 'planting':
      return <PlantingScreen key={phase.player} match={match} player={phase.player} onLeave={onLeave} />;
    case 'digging':
      return <DiggingScreen key={phase.player} match={match} player={phase.player} onLeave={onLeave} />;
    case 'finished':
      return <FinishedScreen match={match} challenge={phase.challenge} />;
  }
}
