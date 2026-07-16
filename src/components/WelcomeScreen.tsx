import React from 'react';

interface Props {
  onEnter: () => void;
}

export function WelcomeScreen({ onEnter }: Props) {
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
      </div>

      <div className="welcome-leaves welcome-leaves-left">
        🗺️
      </div>

      <div className="welcome-leaves welcome-leaves-right">
        📷
      </div>
    </div>
  );
}
