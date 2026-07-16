import React, { useMemo, useState } from 'react';
import {
  AnalyticsDashboardData,
  getAnalyticsDashboardData,
} from '../services/analyticsDashboardService';

interface Props {
  onBack: () => void;
}

const SESSION_KEY = 'heinzfest_analytics_unlocked';

function formatNumber(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '-';
  }

  return value.toLocaleString('fr-FR');
}

function formatPercent(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '-';
  }

  return `${value.toFixed(2)} %`;
}

function formatDuration(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '-';
  }

  const totalSeconds = Math.max(0, Math.round(value));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours} h ${minutes} min ${seconds} s`;
  }

  if (minutes > 0) {
    return `${minutes} min ${seconds} s`;
  }

  return `${seconds} s`;
}

export function AnalyticsScreen({ onBack }: Props) {
  const expectedPassword = import.meta.env.MPD_ANALYTICS ?? '';
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(
    sessionStorage.getItem(SESSION_KEY) === '1'
  );
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<string>('');

  const hasPasswordConfigured = expectedPassword.trim().length > 0;

  const totals = useMemo(() => data?.overview ?? null, [data]);

  const shareGameClicks = useMemo(() => {
    return (data?.engagementEvents ?? []).find((item) => item.event_name === 'share_clicked')?.event_count ?? 0;
  }, [data]);

  const festivalJoinClicks = useMemo(() => {
    return (data?.engagementEvents ?? []).find((item) => item.event_name === 'festival_link_clicked')?.event_count ?? 0;
  }, [data]);

  const creatorContactClicks = useMemo(() => {
    return (data?.engagementEvents ?? []).find((item) => item.event_name === 'creator_contact_clicked')?.event_count ?? 0;
  }, [data]);

  const unlock = async () => {
    setAuthError('');

    if (!hasPasswordConfigured) {
      setAuthError('MPD_ANALYTICS est absent du .env.');
      return;
    }

    if (passwordInput !== expectedPassword) {
      setAuthError('Mot de passe invalide.');
      return;
    }

    setIsUnlocked(true);
    sessionStorage.setItem(SESSION_KEY, '1');

    if (!data) {
      await refresh();
    }
  };

  const lock = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsUnlocked(false);
    setPasswordInput('');
  };

  const refresh = async () => {
    setLoading(true);
    setLoadError('');

    try {
      const next = await getAnalyticsDashboardData();
      setData(next);
      setUpdatedAt(new Date().toLocaleString('fr-FR'));

      if (!next.overview) {
        setLoadError('Impossible de lire les analytics. Verifie les migrations RPC et les grants.');
      }
    } catch {
      setLoadError('Erreur inattendue pendant le chargement analytics.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (isUnlocked && !data && !loading) {
      void refresh();
    }
  }, [isUnlocked, data, loading]);

  if (!isUnlocked) {
    return (
      <div className="screen analytics-screen expedition-background">
        <div className="analytics-card expedition-card analytics-lock-card">
          <div className="analytics-lock-badge">ACCES RESTREINT</div>
          <h1 className="analytics-title">TABLEAU ANALYTICS PRIVE</h1>
          <p className="analytics-subtitle">
            Acces reserve createur et organisateurs Heinz Fest.
          </p>

          <input
            type="password"
            className="pseudo-input"
            placeholder="Mot de passe analytics"
            value={passwordInput}
            onChange={(event) => setPasswordInput(event.target.value)}
          />

          {authError && <div className="result-error">{authError}</div>}

          <div className="analytics-actions">
            <button className="expedition-button-primary" onClick={unlock}>
              OUVRIR LES ANALYTICS
            </button>
            <button className="expedition-button-secondary" onClick={onBack}>
              RETOUR
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen analytics-screen expedition-background">
      <div className="analytics-card expedition-card analytics-card-wide">
        <div className="analytics-header-row">
          <div>
            <h1 className="analytics-title">TABLEAU ANALYTICS PRIVE</h1>
            <div className="analytics-meta-row">
              {updatedAt ? `Derniere mise a jour: ${updatedAt}` : 'Aucune donnee chargee'}
            </div>
          </div>
          <div className="analytics-actions-inline">
            <button className="expedition-button-secondary" onClick={() => void refresh()}>
              ACTUALISER
            </button>
            <button className="expedition-button-secondary" onClick={lock}>
              VERROUILLER
            </button>
            <button className="expedition-button-secondary" onClick={onBack}>
              RETOUR
            </button>
          </div>
        </div>

        {loading && <div className="result-feedback">Chargement des analytics...</div>}
        {loadError && <div className="result-error">{loadError}</div>}

        <div className="analytics-hero-grid">
          <div className="analytics-hero-card">
            <span>Visiteurs uniques</span>
            <strong>{formatNumber(totals?.unique_visitors_entered)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Clics partage du jeu</span>
            <strong>{formatNumber(shareGameClicks)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Visiteurs uniques partage</span>
            <strong>{formatNumber(totals?.unique_share_visitors)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Clics rejoindre festival</span>
            <strong>{formatNumber(festivalJoinClicks)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Visiteurs uniques festival</span>
            <strong>{formatNumber(totals?.unique_festival_visitors)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Clics contacter le créateur</span>
            <strong>{formatNumber(creatorContactClicks)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Utilisateurs uniques contact créateur</span>
            <strong>{formatNumber(totals?.unique_creator_contact_visitors)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Taux completion</span>
            <strong>{formatPercent(totals?.completion_rate_percent)}</strong>
          </div>
          <div className="analytics-hero-card">
            <span>Temps total joue</span>
            <strong>{formatDuration(totals?.total_play_time_seconds)}</strong>
          </div>
        </div>

        <div className="analytics-grid">
          <div className="analytics-block">
            <h2>Vue globale</h2>
            <div className="analytics-kpi-grid">
              <div><span>Visiteurs uniques</span><strong>{formatNumber(totals?.unique_visitors_entered)}</strong></div>
              <div><span>Visiteurs uniques partage</span><strong>{formatNumber(totals?.unique_share_visitors)}</strong></div>
              <div><span>Visiteurs uniques festival</span><strong>{formatNumber(totals?.unique_festival_visitors)}</strong></div>
              <div><span>Clics contacter le créateur</span><strong>{formatNumber(totals?.creator_contact_clicks)}</strong></div>
              <div><span>Utilisateurs uniques contact créateur</span><strong>{formatNumber(totals?.unique_creator_contact_visitors)}</strong></div>
              <div><span>Joueurs uniques</span><strong>{formatNumber(totals?.unique_players_started)}</strong></div>
              <div><span>Parties commencees</span><strong>{formatNumber(totals?.started_games)}</strong></div>
              <div><span>Parties terminees</span><strong>{formatNumber(totals?.completed_games)}</strong></div>
              <div><span>Parties abandonnees</span><strong>{formatNumber(totals?.abandoned_games)}</strong></div>
              <div><span>Taux completion</span><strong>{formatPercent(totals?.completion_rate_percent)}</strong></div>
              <div><span>Parties moyennes / joueur</span><strong>{formatNumber(totals?.avg_games_per_player)}</strong></div>
              <div><span>Joueurs rejouant</span><strong>{formatNumber(totals?.replay_players)}</strong></div>
              <div><span>% joueurs rejouant</span><strong>{formatPercent(totals?.replay_players_percent)}</strong></div>
            </div>
          </div>

          <div className="analytics-block">
            <h2>Temps & performance</h2>
            <div className="analytics-kpi-grid">
              <div><span>Temps total joue</span><strong>{formatDuration(totals?.total_play_time_seconds)}</strong></div>
              <div><span>Durée moyenne terminée</span><strong>{formatDuration(totals?.avg_completed_game_seconds)}</strong></div>
              <div><span>Durée moyenne abandon</span><strong>{formatDuration(totals?.avg_abandoned_game_seconds)}</strong></div>
              <div><span>Score moyen</span><strong>{formatNumber(totals?.avg_score)}</strong></div>
              <div><span>Precision moyenne</span><strong>{formatPercent(totals?.avg_accuracy)}</strong></div>
              <div><span>Combo moyen</span><strong>{formatNumber(totals?.avg_max_combo)}</strong></div>
              <div><span>Moyenne PARFAIT</span><strong>{formatNumber(totals?.avg_perfect)}</strong></div>
              <div><span>Moyenne SUPER</span><strong>{formatNumber(totals?.avg_super)}</strong></div>
              <div><span>Moyenne BIEN</span><strong>{formatNumber(totals?.avg_good)}</strong></div>
              <div><span>Moyenne RATE</span><strong>{formatNumber(totals?.avg_miss)}</strong></div>
            </div>
          </div>

          <div className="analytics-block">
            <h2>Difficulte</h2>
            <div className="analytics-kpi-grid">
              <div><span>Clics vides moyens</span><strong>{formatNumber(totals?.avg_empty_clicks)}</strong></div>
              <div><span>Taux pieges touches</span><strong>{formatPercent((totals?.traps_hit_rate ?? null) != null ? (totals!.traps_hit_rate! * 100) : null)}</strong></div>
              <div><span>Taux reliques attrapees</span><strong>{formatPercent((totals?.bonuses_catch_rate ?? null) != null ? (totals!.bonuses_catch_rate! * 100) : null)}</strong></div>
            </div>

            <h3>Abandons par section</h3>
            <ul className="analytics-list">
              {(data?.abandonBySection ?? []).map((item) => (
                <li key={`sec-${item.last_section_reached}`}>
                  <span>Section {item.last_section_reached}</span>
                  <strong>{item.abandoned_games}</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="analytics-block">
            <h2>Engagement</h2>
            <ul className="analytics-list">
              {(data?.engagementEvents ?? []).map((item) => (
                <li key={item.event_name}>
                  <span>{item.event_name}</span>
                  <strong>{item.event_count ?? 0}</strong>
                </li>
              ))}
            </ul>

            <h3>Erreurs techniques</h3>
            <ul className="analytics-list analytics-list-danger">
              {(data?.technicalErrors ?? []).map((item) => (
                <li key={item.event_name}>
                  <span>{item.event_name}</span>
                  <strong>{item.error_count ?? 0}</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="analytics-block">
            <h2>Utilisation par jour</h2>
            <ul className="analytics-list">
              {(data?.dailyUsage ?? []).slice(-14).map((item, index) => (
                <li key={`day-${index}`}>
                  <span>{item.day?.slice(0, 10)}</span>
                  <strong>{item.unique_players} joueurs / {item.started_games} parties</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="analytics-block">
            <h2>Utilisation par heure</h2>
            <ul className="analytics-list">
              {(data?.hourlyUsage ?? []).slice(-24).map((item, index) => (
                <li key={`hour-${index}`}>
                  <span>{item.hour?.slice(0, 16).replace('T', ' ')}</span>
                  <strong>{item.unique_players} joueurs / {item.started_games} parties</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
