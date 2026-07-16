import React, { useRef, useEffect, useState } from 'react';
import { createGame, destroyGame } from '../game/Game';
import { generateBeatmap, BeatTarget, SECTION_TRANSITIONS } from '../game/beatmap';
import {
  playGameplayMusic,
  stopGameplayMusic,
  getGameplayDurationMs,
  getGameplayTimeMs,
  seekGameplayByMs,
  stopWaitingMusic,
  stopVictoryMusic,
  playWaitingMusic,
} from '../services/audioService';
import {
  completeGameSession,
  startGameSession,
  trackAnalyticsEvent,
  updateGameSessionProgress,
} from '../services/analyticsService';
import {
  on,
  offAll,
  EVT_GAME_OVER,
  EVT_SCORE,
  EVT_JUDGMENT,
  EVT_SECTION,
  EVT_FLASH,
  FlashPayload,
  JudgmentPayload,
  ScorePayload,
  SectionPayload,
} from '../game/gameEvents';
import { GameResults, Judgment, JUDGMENT_COLORS } from '../types/game';
import { AudioSpectrum } from './AudioSpectrum';

interface Props {
  onGameOver: (results: GameResults) => void;
  onHome: () => void;
}

type GamePhase = 'tutorial' | 'countdown' | 'playing';

export function GameScreen({ onGameOver, onHome }: Props) {
  const isLocalhost =
    typeof window !== 'undefined'
    && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const beatmapRef = useRef<BeatTarget[]>([]);
  const [phase, setPhase] = useState<GamePhase>('tutorial');
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [judgment, setJudgment] = useState<Judgment | ''>('');
  const [sectionTransition, setSectionTransition] = useState<SectionPayload | null>(null);
  const [flashMessage, setFlashMessage] = useState<FlashPayload | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tutorialTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const analyticsProgressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownStartedRef = useRef(false);
  const sessionStartingRef = useRef(false);
  const sessionIdRef = useRef<number | null>(null);
  const sessionCompletedRef = useRef(false);
  const lastSectionReachedRef = useRef(1);
  const maxSectionReached = SECTION_TRANSITIONS.length + 1;

  const sectionLevelById = useRef<Record<string, number>>(
    SECTION_TRANSITIONS.reduce<Record<string, number>>((acc, transition, index) => {
      acc[transition.id] = index + 2;
      return acc;
    }, {})
  );

  function flushAnalyticsProgress(force: boolean = false): void {
    const sessionId = sessionIdRef.current;
    if (!sessionId || sessionCompletedRef.current) {
      return;
    }

    const durationMs = Math.max(0, Math.round(getGameplayTimeMs()));
    if (!force && durationMs <= 0) {
      return;
    }

    void updateGameSessionProgress(
      sessionId,
      durationMs,
      lastSectionReachedRef.current
    );
  }

  function clearAnalyticsProgressTimer(): void {
    if (analyticsProgressTimerRef.current) {
      clearInterval(analyticsProgressTimerRef.current);
      analyticsProgressTimerRef.current = null;
    }
  }

  function cleanup() {
    flushAnalyticsProgress(true);
    clearAnalyticsProgressTimer();

    if (tutorialTimerRef.current) {
      clearTimeout(tutorialTimerRef.current);
      tutorialTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (sectionTimerRef.current) {
      clearTimeout(sectionTimerRef.current);
      sectionTimerRef.current = null;
    }
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    if (startRetryTimerRef.current) {
      clearTimeout(startRetryTimerRef.current);
      startRetryTimerRef.current = null;
    }

    resizeObserverRef.current?.disconnect();
    resizeObserverRef.current = null;

    offAll();
    stopWaitingMusic();
    stopGameplayMusic();
    stopVictoryMusic();
    destroyGame();

    gameRef.current = null;
    sessionStartingRef.current = false;
    sessionIdRef.current = null;
    sessionCompletedRef.current = false;
    lastSectionReachedRef.current = 1;
  }

  useEffect(() => {
    cleanup();
    stopWaitingMusic();
    stopVictoryMusic();
    countdownStartedRef.current = false;
    sessionStartingRef.current = false;
    sessionIdRef.current = null;
    sessionCompletedRef.current = false;
    lastSectionReachedRef.current = 1;
    setPhase('tutorial');
    setCountdown(3);
    setScore(0);
    setCombo(0);
    setMultiplier(1);
    setJudgment('');
    setSectionTransition(null);
    setFlashMessage(null);

    void playWaitingMusic();

    tutorialTimerRef.current = setTimeout(() => {
      startCountdown('auto');
    }, 5000);

    return () => {
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (!isLocalhost) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (phase !== 'playing') {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        seekGameplayByMs(5000);
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        seekGameplayByMs(-5000);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLocalhost, phase]);

  function startCountdown(source: 'manual' | 'auto') {
    if (countdownStartedRef.current) {
      return;
    }

    if (source === 'manual') {
      void trackAnalyticsEvent('tutorial_skipped');
    } else {
      void trackAnalyticsEvent('tutorial_completed');
    }

    countdownStartedRef.current = true;
    if (tutorialTimerRef.current) {
      clearTimeout(tutorialTimerRef.current);
      tutorialTimerRef.current = null;
    }

    stopWaitingMusic();
    setSectionTransition(null);
    setPhase('countdown');
    setCountdown(3);

    let currentCount = 3;

    const runCountdown = () => {
      if (currentCount > 1) {
        currentCount -= 1;
        setCountdown(currentCount);
        countdownTimerRef.current = setTimeout(runCountdown, 1000);
      } else {
        setCountdown(0);
        countdownTimerRef.current = setTimeout(() => {
          setPhase('playing');
          startGame();
        }, 800);
      }
    };

    countdownTimerRef.current = setTimeout(runCountdown, 1000);
  }

  function startGame() {
    if (sessionStartingRef.current || sessionIdRef.current) {
      return;
    }

    sessionStartingRef.current = true;
    sessionIdRef.current = null;
    sessionCompletedRef.current = false;
    lastSectionReachedRef.current = 1;

    clearAnalyticsProgressTimer();
    analyticsProgressTimerRef.current = setInterval(() => {
      flushAnalyticsProgress(false);
    }, 30000);

    const tryStart = () => {
      const durationMs = getGameplayDurationMs();
      if (durationMs <= 0 || isNaN(durationMs)) {
        if (startRetryTimerRef.current) {
          clearTimeout(startRetryTimerRef.current);
        }
        startRetryTimerRef.current = setTimeout(tryStart, 100);
        return;
      }

      if (startRetryTimerRef.current) {
        clearTimeout(startRetryTimerRef.current);
        startRetryTimerRef.current = null;
      }

      beatmapRef.current = generateBeatmap(durationMs);

      void startGameSession()
        .then((sessionId) => {
          sessionIdRef.current = sessionId;
        })
        .finally(() => {
          sessionStartingRef.current = false;
        });

      void playGameplayMusic().then((started) => {
        if (!started) {
          void trackAnalyticsEvent('audio_start_failed', sessionIdRef.current);
        }
      });

      const container = containerRef.current;
      if (container) {
        const game = createGame(container, beatmapRef.current);
        gameRef.current = game;

        resizeObserverRef.current?.disconnect();
        resizeObserverRef.current = new ResizeObserver(() => {
          const bounds = container.getBoundingClientRect();
          const w = Math.max(1, Math.round(bounds.width));
          const h = Math.max(1, Math.round(bounds.height));
          if (game.scale.width !== w || game.scale.height !== h) {
            game.scale.resize(w, h);
          }
        });
        resizeObserverRef.current.observe(container);

        requestAnimationFrame(() => {
          const bounds = container.getBoundingClientRect();
          game.scale.resize(
            Math.max(1, Math.round(bounds.width)),
            Math.max(1, Math.round(bounds.height))
          );
        });
      }

      on(EVT_SCORE, ((data: ScorePayload) => {
        setScore(data.score);
        setCombo(data.combo);
        setMultiplier(data.multiplier);
      }) as any);

      on(EVT_JUDGMENT, ((data: JudgmentPayload) => {
        setJudgment(data.judgment);
        setTimeout(() => setJudgment(''), 600);
      }) as any);

      on(EVT_SECTION, ((data: SectionPayload) => {
        const sectionLevel = sectionLevelById.current[data.id] ?? lastSectionReachedRef.current;
        lastSectionReachedRef.current = Math.min(
          maxSectionReached,
          Math.max(lastSectionReachedRef.current, sectionLevel)
        );

        flushAnalyticsProgress(true);

        if (sectionTimerRef.current) {
          clearTimeout(sectionTimerRef.current);
        }

        setSectionTransition(data);
        sectionTimerRef.current = setTimeout(() => {
          setSectionTransition(null);
          sectionTimerRef.current = null;
        }, data.durationMs);
      }) as any);

      on(EVT_FLASH, ((data: FlashPayload) => {
        if (flashTimerRef.current) {
          clearTimeout(flashTimerRef.current);
        }

        setFlashMessage(data);
        flashTimerRef.current = setTimeout(() => {
          setFlashMessage(null);
          flashTimerRef.current = null;
        }, data.durationMs);
      }) as any);

      on(EVT_GAME_OVER, ((results: GameResults) => {
        stopGameplayMusic();

        const sessionId = sessionIdRef.current;
        if (sessionId && !sessionCompletedRef.current) {
          sessionCompletedRef.current = true;
          clearAnalyticsProgressTimer();
          void completeGameSession(sessionId, {
            durationMs: results.analyticsSummary.durationMs,
            lastSectionReached: results.analyticsSummary.lastSectionReached,
            score: results.score,
            accuracy: results.accuracy,
            maxCombo: results.maxCombo,
            perfectCount: results.analyticsSummary.perfectCount,
            superCount: results.analyticsSummary.superCount,
            goodCount: results.analyticsSummary.goodCount,
            missCount: results.analyticsSummary.missCount,
            gameplayClicks: results.analyticsSummary.gameplayClicks,
            emptyClicks: results.analyticsSummary.emptyClicks,
            trapsDisplayed: results.analyticsSummary.trapsDisplayed,
            trapsClicked: results.analyticsSummary.trapsClicked,
            bonusesDisplayed: results.analyticsSummary.bonusesDisplayed,
            bonusesCaught: results.analyticsSummary.bonusesCaught,
          });
        }

        onGameOver(results);
      }) as any);
    };

    tryStart();
  }

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushAnalyticsProgress(true);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <div className="screen game-screen">
      {phase === 'tutorial' && (
        <div className="tutorial-overlay">
          <div className="tutorial-card">
            <div className="tutorial-title">COMMENT JOUER ?</div>

            <div className="tutorial-demo">
              <div className="tutorial-ring" />
              <div className="tutorial-fruit">🧭</div>
              <div className="tutorial-perfect">PARFAIT !</div>
            </div>

            <p className="tutorial-main-text">
              Touche l’équipement quand le viseur le rejoint !
            </p>

            <p className="tutorial-secondary-text">
              Enchaîne les captures pour augmenter ta série.
            </p>

            <button
              type="button"
              className="tutorial-start-button expedition-button-primary"
              onClick={() => startCountdown('manual')}
            >
              MISSION COMPRISE
            </button>

            <div className="tutorial-auto-text">Démarrage automatique…</div>
          </div>
        </div>
      )}

      {phase === 'countdown' && (
        <div className="countdown-overlay">
          <div className="game-countdown-number" key={countdown}>
            {countdown === 0 ? 'GO!' : countdown}
          </div>
        </div>
      )}

      {phase === 'playing' && sectionTransition && (
        <div
          key={sectionTransition.id}
          className={`section-transition section-transition-${sectionTransition.animation}`}
        >
          <div className="section-transition-effect">
            <div className="section-transition-emoji">
              {sectionTransition.emoji}
            </div>

            <div className="section-transition-title">
              {sectionTransition.title}
            </div>

            {sectionTransition.subtitle && (
              <div className="section-transition-subtitle">
                {sectionTransition.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'playing' && flashMessage && (
        <div
          key={flashMessage.id}
          className="game-flash-message"
          style={{
            left: `${flashMessage.xPercent}%`,
            top: `${flashMessage.yPercent}%`,
            animationDuration: `${flashMessage.durationMs}ms`,
            ['--flash-rotation' as any]: `${flashMessage.rotationDeg}deg`,
          }}
        >
          {flashMessage.text}
        </div>
      )}

      <div ref={containerRef} className="phaser-container" />
      {phase === 'playing' && (
        <div className="game-hud">
          <div className="hud-top">
            <div className="hud-card hud-score-card">
              <span className="hud-label">SCORE</span>
              <span className="hud-value">{score.toLocaleString()}</span>
            </div>
            <div className="hud-card hud-multiplier-card">
              <span className="hud-label">RENFORT</span>
              <span className="hud-value">{multiplier > 1 ? `×${multiplier}` : '×1'}</span>
            </div>
            <div className={`hud-card hud-combo-card ${combo >= 10 ? 'combo-glow' : ''}`}>
              <span className="hud-label">SÉRIE</span>
              <span className="hud-value">{combo > 0 ? `${combo}` : '0'}</span>
            </div>
          </div>
          <div className="hud-judgment" style={{ color: judgment ? JUDGMENT_COLORS[judgment] : 'transparent' }}>
            {judgment}
          </div>
        </div>
      )}
      <AudioSpectrum active={phase === 'playing'} />
    </div>
  );
}
