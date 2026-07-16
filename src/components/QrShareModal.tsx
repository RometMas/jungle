import React, { useEffect, useState } from 'react';

interface Props {
  open: boolean;
  gameUrl: string;
  onClose: () => void;
}

export function QrShareModal({ open, gameUrl, onClose }: Props) {
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setCopyState('idle');
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=768x768&data=${encodeURIComponent(gameUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(gameUrl);
      setCopyState('success');
    } catch {
      setCopyState('error');
    }
  };

  return (
    <div className="qr-share-modal" role="dialog" aria-modal="true" aria-label="Partager le jeu par QR code">
      <button
        type="button"
        className="qr-share-modal-backdrop"
        onClick={onClose}
        aria-label="Fermer la fenetre QR code"
      />

      <div className="qr-share-modal-card expedition-card">
        <div className="qr-share-modal-title">PARTAGER LE JEU</div>
        <img
          src={qrCodeUrl}
          alt="QR code du jeu"
          className="qr-share-modal-image"
        />
        <div className="qr-share-modal-url">{gameUrl}</div>

        <div className="qr-share-modal-actions">
          <button
            type="button"
            className="btn-share expedition-button-secondary"
            onClick={handleCopyLink}
          >
            {copyState === 'success' ? 'LIEN COPIE' : 'COPIER LE LIEN'}
          </button>

          <button
            type="button"
            className="btn-home expedition-button-secondary"
            onClick={onClose}
          >
            FERMER
          </button>
        </div>

        {copyState === 'error' && (
          <div className="qr-share-modal-copy-error">
            Impossible de copier automatiquement. Selectionne puis copie le lien ci-dessus.
          </div>
        )}
      </div>
    </div>
  );
}
