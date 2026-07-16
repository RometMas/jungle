import React, { useEffect, useState } from 'react';
import { fetchLeaderboard, LeaderboardEntry } from '../services/scoreService';

interface Props {
  onBack: () => void;
}

export function Leaderboard({ onBack }: Props) {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard().then(data => {
      setRows(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="screen leaderboard-screen expedition-background">
      <div className="leaderboard-content expedition-card">
        <h2 className="leaderboard-title">REGISTRE DES EXPLORATEURS</h2>

        {loading ? (
          <p className="leaderboard-placeholder">Chargement...</p>
        ) : rows.length === 0 ? (
          <p className="leaderboard-placeholder">Aucun score enregistr&eacute; pour l'instant.</p>
        ) : (
          <div className="leaderboard-table">
            <div className="lb-header">
              <span className="lb-avatar">Avatar</span>
              <span className="lb-rank">#</span>
              <span className="lb-name">Pseudo</span>
              <span className="lb-score">Score</span>
              <span className="lb-acc">Pr&eacute;c.</span>
              <span className="lb-combo">Combo</span>
            </div>
            {rows.map((row, i) => (
              <div className="lb-row" key={i}>
                <span className="lb-avatar">
                  {row.avatarUrl ? (
                    <img
                      src={row.avatarUrl}
                      alt={`Avatar de ${row.pseudo}`}
                      className="leaderboard-avatar-image"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="player-avatar-fallback leaderboard-avatar-fallback" aria-hidden="true">🧭</span>
                  )}
                </span>
                <span className="lb-rank">{i + 1}</span>
                <span className="lb-name">{row.pseudo}</span>
                <span className="lb-score">{row.score.toLocaleString()}</span>
                <span className="lb-acc">{row.accuracy.toFixed(1)}%</span>
                <span className="lb-combo">{row.maxCombo}x</span>
              </div>
            ))}
          </div>
        )}

        <button className="btn-back expedition-button-secondary" onClick={onBack}>
          RETOUR AU DOSSIER
        </button>
      </div>
    </div>
  );
}
