import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

import { SharedBackdrop } from '@/components/Backdrop';
import { DiggingScreen } from '@/components/DiggingScreen';
import { FinishedScreen } from '@/components/FinishedScreen';
import { PassScreen } from '@/components/PassScreen';
import { PauseMenu } from '@/components/PauseMenu';
import { PlantingScreen } from '@/components/PlantingScreen';
import { winnerOf } from '@/game/matchReducer';
import type { Match } from '@/game/types';
import { warmUpSounds } from '@/state/feedback';
import { useGame } from '@/state/MatchProvider';
import { quitApp } from '@/state/quit';

export default function MatchScreen() {
  const router = useRouter();
  const { match, prefs, dispatch } = useGame();
  const [paused, setPaused] = useState(false);
  /** The players have looked at the winning board and moved on to the results. */
  const [seen, setSeen] = useState(false);
  if (seen && match?.phase.type !== 'finished') setSeen(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(true);
      return true;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => (prefs.sound ? warmUpSounds() : undefined), [prefs.sound]);

  const leave = () => {
    setPaused(false);
    router.dismissTo('/');
  };
  return (
    <SharedBackdrop scene={sceneOf(match, seen)}>
      {match ? (
        <Phase
          match={match}
          seen={seen}
          onSeeResults={() => setSeen(true)}
          onPause={() => setPaused(true)}
          onReady={() => dispatch({ type: 'ready' })}
        />
      ) : (
        <GoHome />
      )}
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
    </SharedBackdrop>
  );
}

/** Returns to the home screen that is already open, which is much faster than building a new one. */
function GoHome() {
  const router = useRouter();
  useFocusEffect(useCallback(() => router.dismissTo('/'), [router]));
  return null;
}

/** True while the winning dig is still on show. */
function isWinOnShow({ phase }: Match, seen: boolean) {
  return phase.type === 'finished' && !seen && (phase.challenge.stage === 'off' || phase.challenge.stage === 'waiting');
}

/** Must match the scene each screen asks for. */
function sceneOf(match: Match | null, seen: boolean): 'sunset' | 'lagoon' | undefined {
  if (!match) return 'sunset';
  const { phase } = match;
  if (phase.type === 'handoff') return phase.to === 0 ? 'sunset' : 'lagoon';
  if (phase.type !== 'finished' || isWinOnShow(match, seen)) return undefined;
  const { stage } = phase.challenge;
  const showsScore = stage === 'off' || stage === 'waiting' || stage === 'done';
  return showsScore && winnerOf(match) === 1 ? 'lagoon' : 'sunset';
}

function Phase({
  match,
  seen,
  onSeeResults,
  onPause,
  onReady,
}: {
  match: Match;
  seen: boolean;
  onSeeResults: () => void;
  onPause: () => void;
  onReady: () => void;
}) {
  const { phase } = match;
  const won = isWinOnShow(match, seen);
  const digger = phase.type === 'digging' ? phase.player : won ? winnerOf(match) : null;
  // One element for both, so the board survives the winning dig.
  if (digger !== null) {
    return <DiggingScreen match={match} player={digger} won={won} onPause={onPause} onSeeResults={onSeeResults} />;
  }
  switch (phase.type) {
    case 'handoff':
      return <PassScreen match={match} to={phase.to} next={phase.next} onReady={onReady} onPause={onPause} />;
    case 'planting':
      return <PlantingScreen key={phase.player} match={match} player={phase.player} onPause={onPause} />;
    case 'finished':
      return <FinishedScreen match={match} challenge={phase.challenge} />;
    default:
      return null;
  }
}
