import React, { useState, useCallback, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GameScreen } from './components/GameScreen';
import { StartScreen } from './components/StartScreen';
import { ResultScreen } from './components/ResultScreen';
import { Leaderboard } from './components/Leaderboard';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { AboutScreen } from './components/AboutScreen';
import { GameResults, GameScreen as Screen } from './types/game';
import {
  stopAllAudio,
  resetAllAudio,
  playWaitingMusic,
  playVictoryMusic,
  preloadAllAudio,
} from './services/audioService';
import { ensureAnonymousSession } from './services/authService';
import { trackAnalyticsEvent } from './services/analyticsService';
import { offAll } from './game/gameEvents';
import { destroyGame } from './game/Game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [results, setResults] = useState<GameResults | null>(null);
  const [leaderboardBackScreen, setLeaderboardBackScreen] = useState<Screen>('start');

  // Preload all audio without playing
  useEffect(() => {
    preloadAllAudio();

    void ensureAnonymousSession().catch(() => {
      // L'erreur est deja geree et loggee une seule fois dans authService.
    });
  }, []);

  const handleEnter = useCallback(() => {
    const waitingPromise = playWaitingMusic();
    setScreen('start');

    void trackAnalyticsEvent('welcome_enter_clicked');

    void waitingPromise.then((started) => {
      if (!started) {
        void trackAnalyticsEvent('audio_start_failed');
      }
    });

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

  const handleShowLeaderboardFromStart = useCallback(() => {
    setLeaderboardBackScreen('start');
    setScreen('leaderboard');
  }, []);

  const handleShowLeaderboardFromResult = useCallback(() => {
    setLeaderboardBackScreen('result');
    setScreen('leaderboard');
  }, []);

  const handleShowAnalytics = useCallback(() => {
    setScreen('analytics');
  }, []);

  const handleShowAbout = useCallback(() => {
    setScreen('about');
  }, []);

  const handleBackFromLeaderboard = useCallback(() => {
    setScreen(leaderboardBackScreen === 'result' && results ? 'result' : 'start');
  }, [leaderboardBackScreen, results]);

  return (
    <div className="app">
      {screen === 'welcome' && (
        <WelcomeScreen onEnter={handleEnter} />
      )}
      {screen === 'start' && (
        <StartScreen
          onPlay={handlePlay}
          onLeaderboard={handleShowLeaderboardFromStart}
          onAnalytics={handleShowAnalytics}
          onAbout={handleShowAbout}
        />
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
          onLeaderboard={handleShowLeaderboardFromResult}
        />
      )}
      {screen === 'leaderboard' && (
        <Leaderboard onBack={handleBackFromLeaderboard} />
      )}
      {screen === 'analytics' && (
        <AnalyticsScreen onBack={handleBackFromLeaderboard} />
      )}
      {screen === 'about' && (
        <AboutScreen onBack={handleBackFromLeaderboard} />
      )}
    </div>
  );
}
