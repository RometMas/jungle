import React, { useState } from 'react';
import { stopWaitingMusic } from '../services/audioService';
import { QrShareModal } from './QrShareModal';
import { trackAnalyticsEvent } from '../services/analyticsService';

const FESTIVAL_TICKETING_URL =
  'https://my.weezevent.com/heinz-fest-7-a-la-conquete-de-la-jungle';

interface Props {
  onPlay: () => void;
  onLeaderboard: () => void;
  onAnalytics: () => void;
  onAbout: () => void;
}

export function StartScreen({ onPlay, onLeaderboard, onAnalytics, onAbout }: Props) {
  const gameUrl = window.location.origin;
  const [isQrOpen, setIsQrOpen] = useState(false);

  const handlePlay = () => {
    stopWaitingMusic();
    onPlay();
    void trackAnalyticsEvent('play_clicked');
  };

  const handleLeaderboard = () => {
    onLeaderboard();
    void trackAnalyticsEvent('leaderboard_viewed');
  };

  const handleOpenQrCode = () => {
    void trackAnalyticsEvent('share_clicked');
    setIsQrOpen(true);
  };

  const handleFestival = () => {
    void trackAnalyticsEvent('festival_link_clicked');
    window.open(FESTIVAL_TICKETING_URL, '_blank', 'noopener,noreferrer');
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
        <button className="btn-leaderboard expedition-button-secondary" onClick={handleLeaderboard}>
          REGISTRE DES EXPLORATEURS
        </button>
        <button className="btn-qr expedition-button-secondary" onClick={handleFestival}>
          REJOINDRE LE FESTIVAL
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

        <div className="start-discreet-links" aria-label="navigation secondaire">
          <button className="start-discreet-link" onClick={onAnalytics}>
            ANALYTICS PRIVÉES
          </button>
          <button className="start-discreet-link" onClick={onAbout}>
            À PROPOS DU PROJET
          </button>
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
