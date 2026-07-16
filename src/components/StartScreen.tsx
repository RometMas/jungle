import React, { useState } from 'react';
import { stopWaitingMusic } from '../services/audioService';
import { QrShareModal } from './QrShareModal';

interface Props {
  onPlay: () => void;
  onLeaderboard: () => void;
}

export function StartScreen({ onPlay, onLeaderboard }: Props) {
  const gameUrl = window.location.origin;
  const [isQrOpen, setIsQrOpen] = useState(false);

  const handlePlay = () => {
    stopWaitingMusic();
    onPlay();
  };

  const handleOpenQrCode = () => {
    setIsQrOpen(true);
  };

  return (
    <div className="screen start-screen expedition-background">
      <div className="jungle-bg" />
      <div className="start-content expedition-card">
        <div className="logo-area">
          <div className="title-emoji">🧭 📷 🗺️ 🔦</div>
          <h1 className="game-title">DOSSIER D'EXPÉDITION</h1>
          <h2 className="game-subtitle">HEINZ FEST #7</h2>
        </div>
        <p className="instructions">
          Récupère l'équipement, évite les pièges et retrouve les reliques du temple.
        </p>
        <button className="btn-play expedition-button-primary" onClick={handlePlay}>
          LANCER LA MISSION
        </button>
        <button className="btn-leaderboard expedition-button-secondary" onClick={onLeaderboard}>
          REGISTRE DES EXPLORATEURS
        </button>
        <button className="btn-qr expedition-button-secondary" onClick={handleOpenQrCode}>
          PARTAGER LE JEU (QR CODE)
        </button>
        <div className="fruits-preview">
          <span className="preview-fruit">🧭</span>
          <span className="preview-fruit">📷</span>
          <span className="preview-fruit">🗺️</span>
          <span className="preview-fruit">🔦</span>
        </div>
      </div>

      <QrShareModal
        open={isQrOpen}
        gameUrl={gameUrl}
        onClose={() => setIsQrOpen(false)}
      />
    </div>
  );
}
