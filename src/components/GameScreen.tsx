import React, { useRef, useEffect, useState } from 'react';
import { createGame, destroyGame } from '../game/Game';
import { generateBeatmap, BeatTarget } from '../game/beatmap';
import {
  playGameplayMusic,
  stopGameplayMusic,
  getGameplayDurationMs,
  stopWaitingMusic,
  stopVictoryMusic,
  playWaitingMusic,
} from '../services/audioService';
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

interface Props {
  onGameOver: (results: GameResults) => void;
  onHome: () => void;
}

type GamePhase = 'tutorial' | 'countdown' | 'playing';

export function GameScreen({ onGameOver, onHome }: Props) {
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
  const countdownStartedRef = useRef(false);

  function cleanup() {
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

    resizeObserverRef.current?.disconnect();
    resizeObserverRef.current = null;

    offAll();
    stopWaitingMusic();
    stopGameplayMusic();
    stopVictoryMusic();
    destroyGame();

    gameRef.current = null;
  }

  useEffect(() => {
    cleanup();
    stopWaitingMusic();
    stopVictoryMusic();
    countdownStartedRef.current = false;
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
      startCountdown();
    }, 5000);

    return () => {
      cleanup();
    };
  }, []);

  function startCountdown() {
    if (countdownStartedRef.current) {
      return;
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
    const tryStart = () => {
      const durationMs = getGameplayDurationMs();
      if (durationMs <= 0 || isNaN(durationMs)) {
        setTimeout(tryStart, 100);
        return;
      }

      beatmapRef.current = generateBeatmap(durationMs);
      playGameplayMusic();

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
        onGameOver(results);
      }) as any);
    };

    tryStart();
  }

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
              onClick={startCountdown}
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
    </div>
  );
}
