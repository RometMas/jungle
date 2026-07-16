import React, { useEffect, useMemo, useState } from 'react';
import { GameResults } from '../types/game';
import {
  changeMyPseudo,
  getMyPlayerProfile,
  saveMyBestScore,
  toPlayerServiceError,
} from '../services/playerService';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { PlayerProfile } from '../types/player';
import { AvatarEditor } from './AvatarEditor';
import { QrShareModal } from './QrShareModal';

const FESTIVAL_START_DATE = '2026-07-24T18:00:00+02:00';
const FESTIVAL_TICKETING_URL =
  'https://my.weezevent.com/heinz-fest-7-a-la-conquete-de-la-jungle';

interface Props {
  results: GameResults;
  onReplay: () => void;
  onHome: () => void;
  onLeaderboard: () => void;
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
  if (score < 5000) return "La jungle t'a surpris... Reviens plus fort !";
  if (score < 15000) return "Belle expédition ! Le temple n'est plus très loin.";
  if (score < 30000) return "La jungle commence à reconnaître son maître !";
  return 'Gardien de la jungle ! Qui pourra battre ton score ?';
}

function formatDateFr(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleString('fr-FR');
}

export function ResultScreen({ results, onReplay, onHome, onLeaderboard }: Props) {
  const gameUrl = window.location.origin;
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingScore, setSavingScore] = useState(false);
  const [pseudoInput, setPseudoInput] = useState('');
  const [editingPseudo, setEditingPseudo] = useState(false);
  const [newPseudo, setNewPseudo] = useState('');
  const [changingPseudo, setChangingPseudo] = useState(false);
  const [showAvatarOnboarding, setShowAvatarOnboarding] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(getFestivalCountdown());
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [reportSavedForRun, setReportSavedForRun] = useState(false);

  const totalCollected = useMemo(
    () =>
      results.collectedByType.banana
      + results.collectedByType.coconut
      + results.collectedByType.pineapple
      + results.collectedByType.mango,
    [results]
  );

  const hasExistingPseudo = Boolean(profile?.pseudo?.trim());

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getFestivalCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      setLoadingProfile(true);
      setErrorMessage('');
      try {
        const currentProfile = await getMyPlayerProfile();
        if (!mounted) return;

        setProfile(currentProfile);
        if (currentProfile) {
          setPseudoInput(currentProfile.pseudo);
          setNewPseudo(currentProfile.pseudo);
        }
      } catch (error) {
        if (!mounted) return;
        setErrorMessage(toPlayerServiceError(error).message);
      } finally {
        if (mounted) {
          setLoadingProfile(false);
        }
      }
    };

    void loadProfile();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveScore = async () => {
    setFeedback('');
    setErrorMessage('');
    setSavingScore(true);

    try {
      const isFirstProfileSave = !profile;
      const updatedProfile = await saveMyBestScore({
        pseudo: profile ? null : pseudoInput,
        results,
      });

      setProfile(updatedProfile);
      setPseudoInput(updatedProfile.pseudo);
      setNewPseudo(updatedProfile.pseudo);
      setEditingPseudo(false);
      setShowAvatarOnboarding(isFirstProfileSave);
      setReportSavedForRun(true);
      setFeedback('Rapport enregistré.');
      void trackAnalyticsEvent('score_saved');
    } catch (error) {
      setReportSavedForRun(false);
      const serviceError = toPlayerServiceError(error);
      setErrorMessage(serviceError.message);
      if (
        serviceError.code === 'UNKNOWN_ERROR'
        || serviceError.code === 'AUTH_REQUIRED'
        || serviceError.code === 'ANONYMOUS_AUTH_DISABLED'
      ) {
        void trackAnalyticsEvent('score_save_failed');
      }
    } finally {
      setSavingScore(false);
    }
  };

  const handleChangePseudo = async () => {
    setFeedback('');
    setErrorMessage('');
    setChangingPseudo(true);

    try {
      const updatedProfile = await changeMyPseudo(newPseudo);
      setProfile(updatedProfile);
      setPseudoInput(updatedProfile.pseudo);
      setNewPseudo(updatedProfile.pseudo);
      setEditingPseudo(false);
      setFeedback("Nom d'explorateur mis à jour.");
    } catch (error) {
      setErrorMessage(toPlayerServiceError(error).message);
    } finally {
      setChangingPseudo(false);
    }
  };

  const handleShare = async () => {
    void trackAnalyticsEvent('share_clicked');

    const shareData = {
      title: 'Heinz Fest - À LA CONQUÊTE DE LA JUNGLE',
      text: `J'ai obtenu ${results.score} points avec ${results.accuracy}% de précision et un combo de ${results.maxCombo} ! Arriveras-tu à me battre ? Joue ici: ${gameUrl}`,
      url: gameUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.error(error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleOpenQrCode = () => {
    void trackAnalyticsEvent('share_clicked');
    setIsQrOpen(true);
  };

  const handleFestival = () => {
    void trackAnalyticsEvent('festival_link_clicked');
    window.open(FESTIVAL_TICKETING_URL, '_blank', 'noopener,noreferrer');
  };

  const handleReplayClick = () => {
    void trackAnalyticsEvent('replay_clicked');
    onReplay();
  };

  const handleOpenLeaderboard = () => {
    void trackAnalyticsEvent('leaderboard_viewed');
    onLeaderboard();
  };

  return (
    <div className="screen result-screen expedition-background">
      <div className="result-content expedition-card">
        <div className="result-hero">
          <div className="result-hero-stamp">Carnet valide</div>
          <div className="result-hero-label">RAPPORT D'EXPÉDITION</div>
          <div className="result-hero-score">{results.score.toLocaleString()}</div>
          <div className="result-hero-message">{getPerformanceMessage(results.score)}</div>

          <div className="result-quick-stats">
            <div className="result-quick-item">
              <span className="result-quick-label">Précision</span>
              <span className="result-quick-value">{results.accuracy.toFixed(1)}%</span>
            </div>
            <div className="result-quick-item">
              <span className="result-quick-label">Meilleur combo</span>
              <span className="result-quick-value">{results.maxCombo}x</span>
            </div>
            <div className="result-quick-item">
              <span className="result-quick-label">Reliques</span>
              <span className="result-quick-value">{results.relicCount}</span>
            </div>
          </div>
        </div>

        {hasExistingPseudo && (
          <button
            className="btn-save result-top-save-button expedition-button-primary"
            onClick={reportSavedForRun ? handleOpenLeaderboard : handleSaveScore}
            disabled={savingScore || changingPseudo || loadingProfile}
          >
            {savingScore
              ? '...'
              : reportSavedForRun
                ? 'REGISTRE DES EXPLORATEURS'
                : 'VALIDER MON RAPPORT'}
          </button>
        )}

        <div className="result-countdown">
          <div className="result-countdown-title">LE HEINZ FEST APPROCHE</div>
          {countdown.isStarted ? (
            <>
              <div className="result-countdown-started">LE HEINZ FEST EST LANCÉ !</div>
              <div className="result-countdown-started-sub">La jungle est réveillée. Rejoins-nous !</div>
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

        <button className="btn-festival expedition-button-primary" onClick={handleFestival}>
          JE VIENS AU HEINZ FEST
        </button>

        <button className="btn-share expedition-button-secondary" onClick={handleShare}>
          {copied ? 'RÉSULTAT COPIÉ !' : 'PARTAGER MON EXPÉDITION'}
        </button>

        <button className="btn-qr expedition-button-secondary" onClick={handleOpenQrCode}>
          QR CODE DU JEU
        </button>

        <div className="result-details">
          <div className="result-details-title">DÉTAIL DE TON EXPÉDITION</div>
          <div className="result-details-grid">
            <div className="detail-section-label">Performance</div>
            <div className="detail-item detail-perfect"><span className="detail-label">PARFAIT</span><span className="detail-value">{results.perfectCount}</span></div>
            <div className="detail-item detail-super"><span className="detail-label">SUPER</span><span className="detail-value">{results.superCount}</span></div>
            <div className="detail-item detail-good"><span className="detail-label">BIEN</span><span className="detail-value">{results.goodCount}</span></div>
            <div className="detail-item detail-miss"><span className="detail-label">RATÉ</span><span className="detail-value">{results.missCount}</span></div>

            <div className="detail-section-label">Collecte</div>
            <div className="detail-item detail-collection detail-collection-total"><span className="detail-label">Total équipements récupérés</span><span className="detail-value">{totalCollected}</span></div>
            <div className="detail-item detail-collection"><span className="detail-label">Reliques du temple</span><span className="detail-value">{results.relicCount}</span></div>
            <div className="detail-item detail-collection"><span className="detail-label">Boussoles collectées</span><span className="detail-value">{results.collectedByType.banana}</span></div>
            <div className="detail-item detail-collection"><span className="detail-label">Appareils collectés</span><span className="detail-value">{results.collectedByType.coconut}</span></div>
            <div className="detail-item detail-collection"><span className="detail-label">Cartes collectées</span><span className="detail-value">{results.collectedByType.pineapple}</span></div>
            <div className="detail-item detail-collection"><span className="detail-label">Lampes collectées</span><span className="detail-value">{results.collectedByType.mango}</span></div>
          </div>
        </div>

        <div className="result-section-title">PROFIL EXPLORATEUR</div>
        {loadingProfile ? (
          <div className="result-profile-note">Chargement du profil...</div>
        ) : profile ? (
          <div className="result-profile-box">
            <div className="result-profile-line">
              <span className="detail-label">Meilleur score enregistré</span>
              <span className="detail-value">{profile.bestScore.toLocaleString()}</span>
            </div>

            <AvatarEditor
                profile={profile}
                onProfileUpdated={(nextProfile) => {
                  setProfile(nextProfile);
                  setPseudoInput(nextProfile.pseudo);
                  setNewPseudo(nextProfile.pseudo);
                  setShowAvatarOnboarding(false);
                }}
                disabled={savingScore || changingPseudo}
                onFeedback={setFeedback}
                onError={setErrorMessage}
                onUploadSuccess={() => {
                  void trackAnalyticsEvent('avatar_uploaded');
                }}
                onUploadError={() => {
                  void trackAnalyticsEvent('avatar_upload_failed');
                }}
            />

            {showAvatarOnboarding && (
              <div className="result-avatar-onboarding">
                <div className="result-section-title">AJOUTER UNE PHOTO D'EXPLORATEUR</div>
                <div className="result-profile-note">
                  Cette image sera visible publiquement dans le classement.
                </div>
                <div className="result-profile-note">L'avatar n'est pas obligatoire.</div>
              </div>
            )}

            {!editingPseudo ? (
              <>
                <button
                  className="btn-share-discreet"
                  onClick={() => setEditingPseudo(true)}
                  disabled={!profile.canChangePseudo}
                >
                  MODIFIER MON PSEUDO
                </button>
                <div className="result-profile-rule result-profile-rule-discreet">
                  {profile.hasFreePseudoChange
                    ? 'Une seule modification de pseudo est possible.'
                    : profile.canChangePseudo
                      ? 'Tu peux modifier ton pseudo maintenant.'
                      : `Tu pourras modifier ton pseudo a partir du ${formatDateFr(profile.nextPseudoChangeAt)}.`}
                </div>
              </>
            ) : (
              <div className="result-edit-pseudo">
                <input
                  type="text"
                  className="pseudo-input"
                  placeholder="Nouveau pseudo"
                  maxLength={20}
                  value={newPseudo}
                  onChange={(event) => setNewPseudo(event.target.value)}
                  disabled={changingPseudo}
                />
                <button
                  className="btn-save expedition-button-primary"
                  onClick={handleChangePseudo}
                  disabled={changingPseudo || !newPseudo.trim()}
                >
                  {changingPseudo ? '...' : 'CONFIRMER'}
                </button>
                <button
                  className="btn-home expedition-button-secondary"
                  onClick={() => {
                    setEditingPseudo(false);
                    setNewPseudo(profile.pseudo);
                  }}
                  disabled={changingPseudo}
                >
                  ANNULER
                </button>
              </div>
            )}

            <button
              className="btn-save expedition-button-primary"
              onClick={reportSavedForRun ? handleOpenLeaderboard : handleSaveScore}
              disabled={savingScore}
            >
              {savingScore
                ? '...'
                : reportSavedForRun
                  ? 'REGISTRE DES EXPLORATEURS'
                  : 'VALIDER MON RAPPORT'}
            </button>
          </div>
        ) : (
          <div className="result-profile-box">
            <div className="result-profile-rule">
              Ce pseudo sera lié à ce navigateur.
            </div>
            <div className="save-score-area">
              <input
                type="text"
                className="pseudo-input"
                placeholder="Nom de l'explorateur"
                maxLength={20}
                value={pseudoInput}
                onChange={(event) => setPseudoInput(event.target.value)}
                disabled={savingScore}
              />
              <button
                className="btn-save expedition-button-primary"
                onClick={handleSaveScore}
                disabled={savingScore || !pseudoInput.trim()}
              >
                {savingScore ? '...' : 'VALIDER MON RAPPORT'}
              </button>
            </div>
          </div>
        )}

        {errorMessage && <div className="result-error">{errorMessage}</div>}
        {feedback && <div className="result-feedback">{feedback}</div>}

        <div className="result-buttons">
          <button className="btn-replay expedition-button-primary" onClick={handleReplayClick}>
            NOUVELLE EXPÉDITION
          </button>
          <button className="btn-home expedition-button-secondary" onClick={onHome}>
            QUITTER LE RAPPORT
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
