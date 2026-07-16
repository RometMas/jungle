import React from 'react';
import { playWaitingMusic } from '../services/audioService';

interface Props {
  onPlay: () => void;
  onLeaderboard: () => void;
}

export function StartScreen({ onPlay, onLeaderboard }: Props) {
  const handlePlay = () => {
    playWaitingMusic();
    onPlay();
  };

  return (
    <div className="screen start-screen expedition-background">
      <div className="jungle-bg" />
      <div className="start-content expedition-card">
        <div className="logo-area">
          <div className="title-emoji">🧭 📷 🗺️ 🔦</div>
          <h1 className="game-title">DOSSIER D'EXPEDITION</h1>
          <h2 className="game-subtitle">HEINZ FEST #7</h2>
        </div>
        <p className="instructions">
          Recupere l'equipement, evite les pieges et retrouve les reliques du temple.
        </p>
        <button className="btn-play expedition-button-primary" onClick={handlePlay}>
          LANCER LA MISSION
        </button>
        <button className="btn-leaderboard expedition-button-secondary" onClick={onLeaderboard}>
          REGISTRE DES EXPLORATEURS
        </button>
        <div className="fruits-preview">
          <span className="preview-fruit">🧭</span>
          <span className="preview-fruit">📷</span>
          <span className="preview-fruit">🗺️</span>
          <span className="preview-fruit">🔦</span>
        </div>
      </div>
    </div>
  );
}
