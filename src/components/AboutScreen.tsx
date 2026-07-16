import React from 'react';
import {
  PROJECT_INFO,
} from '../config/projectInfo';
import { trackAnalyticsEvent } from '../services/analyticsService';

interface AboutScreenProps {
  onBack: () => void;
}

function hasValue(value: string): boolean {
  return value.trim().length > 0;
}

export function AboutScreen({ onBack }: AboutScreenProps) {
  const info = PROJECT_INFO;

  const hasCreatorIdentity =
    hasValue(info.creatorName)
    || hasValue(info.creatorRole)
    || hasValue(info.companyName);

  const hasFestivalInfo =
    hasValue(info.festivalName)
    || hasValue(info.festivalDates)
    || hasValue(info.festivalLocation);

  const hasTechnologies = info.technologies.length > 0;

  const hasMusicLinks =
    hasValue(info.waitingMusicUrl)
    || hasValue(info.gameplayMusicUrl);

  const creatorContact = hasValue(info.email)
    ? {
      href: `mailto:${info.email}`,
      external: false,
    }
    : hasValue(info.linkedin)
      ? {
        href: info.linkedin,
        external: true,
      }
      : hasValue(info.website)
        ? {
          href: info.website,
          external: true,
        }
        : null;

  return (
    <div className="screen about-screen">
      <div className="about-background-decoration" aria-hidden="true" />

      <main className="about-document" aria-label="À propos du projet Heinz Fest">
        <header className="about-header">
          <div className="about-kicker">DOSSIER DE MISSION - HEINZ FEST #7</div>
          <h1 className="about-title">À PROPOS DU PROJET</h1>
          <p className="about-subtitle">
            <span aria-hidden="true">🧭 </span>
            Carnet d’expédition du mini-jeu Heinz Fest.
          </p>
        </header>

        <section className="about-section about-project-section">
          <div className="about-section-title">EXPÉRIENCE INTERACTIVE</div>
          <h2 className="about-project-name">{info.projectName}</h2>
          {hasValue(info.projectSubtitle) && (
            <p className="about-subtitle">{info.projectSubtitle}</p>
          )}
          {hasValue(info.description) && (
            <p className="about-description">{info.description}</p>
          )}
        </section>

        {hasFestivalInfo && (
          <section className="about-section about-project-section">
            <div className="about-section-title">REPÈRES DE L’EXPÉDITION</div>
            <div className="about-festival-grid">
              {hasValue(info.festivalName) && <div>{info.festivalName}</div>}
              {hasValue(info.festivalDates) && <div>{info.festivalDates}</div>}
              {hasValue(info.festivalLocation) && <div>{info.festivalLocation}</div>}
            </div>
          </section>
        )}

        {hasCreatorIdentity && (
          <section className="about-section about-creator-section">
            <div className="about-section-title">CRÉATION DU PROJET</div>
            <div className="about-creator">
              {hasValue(info.creatorName) && <div>{info.creatorName}</div>}
              {hasValue(info.creatorRole) && <div>{info.creatorRole}</div>}
              {hasValue(info.companyName) && <div>{info.companyName}</div>}
            </div>
          </section>
        )}

        {hasTechnologies && (
          <section className="about-section about-technologies-section">
            <div className="about-section-title">CARNET TECHNIQUE</div>
            <div className="about-technologies">
              {info.technologies.map((tech) => (
                <span className="about-technology-tag" key={tech}>{tech}</span>
              ))}
            </div>
          </section>
        )}

        {hasMusicLinks && (
          <section className="about-section about-soundtrack-section">
            <div className="about-section-title">BANDE SON</div>
            <div className="about-contact-list">
              {hasValue(info.waitingMusicUrl) && (
                <div className="about-contact-item">
                  <div className="about-contact-label">Musique d’attente</div>
                  <a
                    className="about-contact-link"
                    href={info.waitingMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Écouter
                  </a>
                </div>
              )}
              {hasValue(info.gameplayMusicUrl) && (
                <div className="about-contact-item">
                  <div className="about-contact-label">Musique du jeu</div>
                  <a
                    className="about-contact-link"
                    href={info.gameplayMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Écouter
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="about-footer">
          {hasValue(info.version) && (
            <div className="about-version">VERSION {info.version}</div>
          )}
          <p>
            Projet conçu pour proposer une expérience ludique autour de l’univers du Heinz Fest.
          </p>
          <button
            type="button"
            className="about-back-button expedition-button-secondary"
            onClick={onBack}
          >
            RETOUR AU DOSSIER DE MISSION
          </button>

          {creatorContact && (
            <a
              className="about-creator-contact-link"
              href={creatorContact.href}
              target={creatorContact.external ? '_blank' : undefined}
              rel={creatorContact.external ? 'noopener noreferrer' : undefined}
              onClick={() => {
                void trackAnalyticsEvent('creator_contact_clicked');
              }}
            >
              Contacter le créateur
            </a>
          )}
        </footer>
      </main>
    </div>
  );
}
