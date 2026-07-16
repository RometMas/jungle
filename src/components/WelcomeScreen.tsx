import React, { useState } from 'react';
import { QrShareModal } from './QrShareModal';
import { trackAnalyticsEvent } from '../services/analyticsService';

interface Props {
  onEnter: () => void;
}

export function WelcomeScreen({ onEnter }: Props) {
  const gameUrl = window.location.origin;
  const [isQrOpen, setIsQrOpen] = useState(false);

  const handleOpenQrCode = () => {
    void trackAnalyticsEvent('share_clicked');
    setIsQrOpen(true);
  };

  return (
    <div className="screen welcome-screen expedition-background">
      <div className="welcome-jungle-background" />

      <div className="welcome-content expedition-card">
        <div className="welcome-eyebrow">
          HEINZ FEST #7
        </div>

        <div className="welcome-emoji">
          🧭📷🗺️
        </div>

        <h1 className="welcome-title">
          À LA CONQUÊTE
          <span>DE LA JUNGLE</span>
        </h1>

        <p className="welcome-description">
          Ouvre ton carnet d’expédition, franchis le terrain et relève la mission du festival.
        </p>

        <button
          type="button"
          className="welcome-enter-button expedition-button-primary"
          onClick={onEnter}
          aria-label="Entrer dans le jeu Heinz Fest"
        >
          <span className="welcome-enter-icon">
            🗺️
          </span>

          COMMENCER L’EXPÉDITION
        </button>

        <p className="welcome-audio-notice">
          Active le son pour écouter le carnet se mettre à vivre.
        </p>

        <button
          type="button"
          className="welcome-qr-link"
          onClick={handleOpenQrCode}
          aria-label="Ouvrir le QR code pour partager le jeu"
        >
          PARTAGER LE JEU EN QR CODE
        </button>
      </div>

      <div className="welcome-leaves welcome-leaves-left">
        🗺️
      </div>

      <div className="welcome-leaves welcome-leaves-right">
        📷
      </div>

      <QrShareModal
        open={isQrOpen}
        gameUrl={gameUrl}
        onClose={() => setIsQrOpen(false)}
      />
    </div>
  );
}
