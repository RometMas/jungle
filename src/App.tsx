import React, { useState, useCallback, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GameScreen } from './components/GameScreen';
import { StartScreen } from './components/StartScreen';
import { ResultScreen } from './components/ResultScreen';
import { Leaderboard } from './components/Leaderboard';
import { GameResults, GameScreen as Screen } from './types/game';
import {
  stopAllAudio,
  resetAllAudio,
  playWaitingMusic,
  playVictoryMusic,
  preloadAllAudio,
} from './services/audioService';
import { ensureAnonymousSession } from './services/authService';
import { offAll } from './game/gameEvents';
import { destroyGame } from './game/Game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [results, setResults] = useState<GameResults | null>(null);

  // Preload all audio without playing
  useEffect(() => {
    preloadAllAudio();

    void ensureAnonymousSession().catch(() => {
      // L'erreur est deja geree et loggee une seule fois dans authService.
    });
  }, []);

  const handleEnter = useCallback(() => {
    void playWaitingMusic();
    setScreen('start');

    void ensureAnonymousSession().catch(() => {
      // L'erreur est deja geree et loggee une seule fois dans authService.
    });
  }, []);

  const handlePlay = useCallback(() => {
    offAll();
    destroyGame();
    setScreen('countdown');
  }, []);

  const handleGameOver = useCallback((r: GameResults) => {
    setResults(r);
    setScreen('result');
    void playVictoryMusic();
  }, []);

  const handleReplay = useCallback(() => {
    resetAllAudio();
    offAll();
    destroyGame();
    setScreen('countdown');
  }, []);

  const handleHome = useCallback(() => {
    stopAllAudio();
    offAll();
    destroyGame();
    resetAllAudio();
    setResults(null);
    setScreen('start');
    void playWaitingMusic();
  }, []);

  const handleShowLeaderboard = useCallback(() => {
    setScreen('leaderboard');
  }, []);

  const handleBackFromLeaderboard = useCallback(() => {
    setScreen('start');
  }, []);

  return (
    <div className="app">
      {screen === 'welcome' && (
        <WelcomeScreen onEnter={handleEnter} />
      )}
      {screen === 'start' && (
        <StartScreen onPlay={handlePlay} onLeaderboard={handleShowLeaderboard} />
      )}
      {screen === 'countdown' && (
        <GameScreen
          onGameOver={handleGameOver}
          onHome={handleHome}
        />
      )}
      {screen === 'result' && results && (
        <ResultScreen
          results={results}
          onReplay={handleReplay}
          onHome={handleHome}
        />
      )}
      {screen === 'leaderboard' && (
        <Leaderboard onBack={handleBackFromLeaderboard} />
      )}
    </div>
  );
}
