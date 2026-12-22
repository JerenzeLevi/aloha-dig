import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { createMatch, matchReducer, toSafePhase, type MatchAction } from '@/game/matchReducer';
import type { Match } from '@/game/types';
import { giveFeedback, type FeedbackKind } from './feedback';
import { DEFAULT_PREFS, loadAll, saveMatch, savePrefs, type Prefs } from './storage';

interface GameContext {
  loaded: boolean;
  match: Match | null;
  prefs: Prefs;
  updatePrefs: (change: Partial<Prefs>) => void;
  startMatch: (names: [string, string], truthOrDare: boolean) => void;
  /** Call before reopening a match, so it starts on the pass screen. */
  resumeMatch: () => void;
  endMatch: () => void;
  /** Applies an action and returns the resulting match. */
  dispatch: (action: MatchAction) => Match | null;
  feedback: (kind: FeedbackKind) => void;
}

const Context = createContext<GameContext | null>(null);

export function MatchProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [match, setMatch] = useState<Match | null>(null);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    let active = true;
    loadAll().then((saved) => {
      if (!active) return;
      setMatch(saved.match);
      setPrefs(saved.prefs);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loaded) saveMatch(match);
  }, [loaded, match]);

  useEffect(() => {
    if (loaded) savePrefs(prefs);
  }, [loaded, prefs]);

  const updatePrefs = (change: Partial<Prefs>) => setPrefs((current) => ({ ...current, ...change }));

  const value: GameContext = {
    loaded,
    match,
    prefs,
    updatePrefs,
    startMatch: (names, truthOrDare) => {
      updatePrefs({ names, truthOrDare });
      setMatch(
        createMatch({
          names: [names[0] || 'Player 1', names[1] || 'Player 2'],
          truthOrDare,
          starter: Math.random() < 0.5 ? 0 : 1,
          usedCards: prefs.usedCards,
        })
      );
    },
    resumeMatch: () => setMatch((current) => current && toSafePhase(current)),
    endMatch: () => setMatch(null),
    dispatch: (action) => {
      if (!match) return null;
      const next = matchReducer(match, action);
      setMatch((current) => current && matchReducer(current, action));
      if (next.usedCards !== match.usedCards) updatePrefs({ usedCards: next.usedCards });
      return next;
    },
    feedback: (kind) => giveFeedback(kind, prefs),
  };

  return <Context value={value}>{children}</Context>;
}

export function useGame() {
  const game = use(Context);
  if (!game) throw new Error('useGame needs a MatchProvider');
  return game;
}
