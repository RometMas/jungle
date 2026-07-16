import React, { useEffect, useState } from 'react';
import {
  fetchLeaderboardPage,
  LeaderboardEntry,
} from '../services/scoreService';

interface Props {
  onBack: () => void;
}

export function Leaderboard({ onBack }: Props) {
  const pageSize = 20;
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboardPage(page, pageSize).then((result) => {
      setRows(result.rows);
      setTotalPages(result.totalPages);
      setTotalCount(result.totalCount);
      setLoading(false);
    });
  }, [page]);

  const hasPrev = page > 1;
  const hasNext = totalPages > 0 && page < totalPages;
  const rankOffset = (page - 1) * pageSize;

  const handlePrev = () => {
    if (!hasPrev) {
      return;
    }

    setPage((currentPage) => Math.max(1, currentPage - 1));
  };

  const handleNext = () => {
    if (!hasNext) {
      return;
    }

    setPage((currentPage) => currentPage + 1);
  };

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
                <span className="lb-rank">{rankOffset + i + 1}</span>
                <span className="lb-name">{row.pseudo}</span>
                <span className="lb-score">{row.score.toLocaleString()}</span>
                <span className="lb-acc">{row.accuracy.toFixed(1)}%</span>
                <span className="lb-combo">{row.maxCombo}x</span>
              </div>
            ))}
          </div>
        )}

        {!loading && rows.length > 0 && (
          <div className="leaderboard-pagination" aria-label="Pagination du classement">
            <button
              type="button"
              className="leaderboard-page-btn expedition-button-secondary"
              onClick={handlePrev}
              disabled={!hasPrev}
            >
              Precedent
            </button>
            <p className="leaderboard-page-meta">
              Page {page} / {Math.max(totalPages, 1)} • {totalCount} joueurs
            </p>
            <button
              type="button"
              className="leaderboard-page-btn expedition-button-secondary"
              onClick={handleNext}
              disabled={!hasNext}
            >
              Suivant
            </button>
          </div>
        )}

        <button className="btn-back expedition-button-secondary" onClick={onBack}>
          RETOUR AU DOSSIER
        </button>
      </div>
    </div>
  );
}
