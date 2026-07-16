import React, { useState, useEffect } from 'react';
import { GameResults } from '../types/game';
import { saveScore } from '../services/scoreService';

const FESTIVAL_START_DATE = "2026-07-24T18:00:00+02:00";
const FESTIVAL_TICKETING_URL =
  "https://my.weezevent.com/heinz-fest-7-a-la-conquete-de-la-jungle";

interface Props {
  results: GameResults;
  onReplay: () => void;
  onHome: () => void;
}

function getFestivalCountdown() {
  const now = new Date();
  const target = new Date(FESTIVAL_START_DATE);
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isStarted: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, isStarted: false };
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

function getPerformanceMessage(score: number): string {
  if (score < 5000) return "La jungle t'a surpris\u2026 Reviens plus fort !";
  if (score < 15000) return "Belle exp\u00e9dition ! Le temple n\u2019est plus tr\u00e8s loin.";
  if (score < 30000) return "La jungle commence \u00e0 reconna\u00eetre son ma\u00eetre !";
  return "Gardien de la jungle ! Qui pourra battre ton score ?";
}

export function ResultScreen({ results, onReplay, onHome }: Props) {
  const [pseudo, setPseudo] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(getFestivalCountdown());

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getFestivalCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSave = async () => {
    if (!pseudo.trim() || saved || saving) return;
    setSaving(true);
    const ok = await saveScore({
      pseudo: pseudo.trim(),
      score: results.score,
      accuracy: results.accuracy,
      max_combo: results.maxCombo,
    });
    setSaving(false);
    if (ok) setSaved(true);
  };

  const handleShare = async () => {
    const shareData = {
      title: "Heinz Fest - \u00c0 LA CONQU\u00caTE DE LA JUNGLE",
      text: `J\u2019ai obtenu ${results.score} points avec ${results.accuracy}% de pr\u00e9cision et un combo de ${results.maxCombo} ! \ud83c\udf34\ud83c\udf4c Arriveras-tu \u00e0 me battre ?`,
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        console.error(e);
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleFestival = () => {
    window.open(FESTIVAL_TICKETING_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="screen result-screen expedition-background">
      <div className="result-content expedition-card">

        <div className="result-hero">
          <div className="result-hero-label">R&Eacute;SULTAT</div>
          <div className="result-hero-score">{results.score.toLocaleString()}</div>
          <div className="result-hero-message">{getPerformanceMessage(results.score)}</div>
        </div>

        <div className="result-countdown">
          <div className="result-countdown-title">LE HEINZ FEST APPROCHE</div>
          {countdown.isStarted ? (
            <>
              <div className="result-countdown-started">LE HEINZ FEST EST LANC&Eacute; !</div>
              <div className="result-countdown-started-sub">La jungle est r&eacute;veill&eacute;e. Rejoins-nous !</div>
            </>
          ) : (
            <div className="result-countdown-values">
              <div className="countdown-unit">
                <div className="countdown-number">{pad(countdown.days)}</div>
                <div className="countdown-label">Jours</div>
              </div>
              <div className="countdown-separator">:</div>
              <div className="countdown-unit">
                <div className="countdown-number">{pad(countdown.hours)}</div>
                <div className="countdown-label">Heures</div>
              </div>
              <div className="countdown-separator">:</div>
              <div className="countdown-unit">
                <div className="countdown-number">{pad(countdown.minutes)}</div>
                <div className="countdown-label">Minutes</div>
              </div>
              <div className="countdown-separator">:</div>
              <div className="countdown-unit">
                <div className="countdown-number">{pad(countdown.seconds)}</div>
                <div className="countdown-label">Secondes</div>
              </div>
            </div>
          )}
        </div>

        <div className="result-motivation">
          <div className="result-motivation-text">
            La jungle s&rsquo;&eacute;veille bient&ocirc;t en Mayenne.<br />
            Viens vivre l&rsquo;aventure pour de vrai au Heinz Fest !
          </div>
          <div className="result-motivation-cta">
            Ton score est pos&eacute;. Maintenant, viens faire trembler la jungle !
          </div>
        </div>

        <button className="btn-festival expedition-button-primary" onClick={handleFestival}>
          JE VIENS AU HEINZ FEST
        </button>

        <button className="btn-share expedition-button-secondary" onClick={handleShare}>
          {copied ? 'RÉSULTAT COPIÉ !' : 'PARTAGER MON EXPÉDITION'}
        </button>

        <div className="result-details">
          <div className="result-details-title">D&Eacute;TAIL DE TON EXP&Eacute;DITION</div>
          <div className="result-details-grid">
            <div className="detail-item">
              <span className="detail-label">Pr&eacute;cision</span>
              <span className="detail-value">{results.accuracy.toFixed(1)}%</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Meilleur combo</span>
              <span className="detail-value">{results.maxCombo}x</span>
            </div>
            <div className="detail-item detail-perfect">
              <span className="detail-label">PARFAIT</span>
              <span className="detail-value">{results.perfectCount}</span>
            </div>
            <div className="detail-item detail-super">
              <span className="detail-label">SUPER</span>
              <span className="detail-value">{results.superCount}</span>
            </div>
            <div className="detail-item detail-good">
              <span className="detail-label">BIEN</span>
              <span className="detail-value">{results.goodCount}</span>
            </div>
            <div className="detail-item detail-miss">
              <span className="detail-label">RAT&Eacute;</span>
              <span className="detail-value">{results.missCount}</span>
            </div>
          </div>
        </div>

        <div className="result-section-title">ENREGISTRER DANS LE REGISTRE</div>
        <div className="save-score-area">
          <input
            type="text"
            className="pseudo-input"
            placeholder="Ton pseudo..."
            maxLength={20}
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            disabled={saved}
          />
          <button
            className="btn-save expedition-button-primary"
            onClick={handleSave}
            disabled={saved || saving || !pseudo.trim()}
          >
            {saved ? 'ENREGISTR\u00c9 !' : saving ? '...' : 'ENREGISTRER'}
          </button>
        </div>

        <div className="result-buttons">
          <button className="btn-replay expedition-button-primary" onClick={onReplay}>
            NOUVELLE EXPÉDITION
          </button>
          <button className="btn-home expedition-button-secondary" onClick={onHome}>
            QUITTER LE RAPPORT
          </button>
        </div>
      </div>
    </div>
  );
}
