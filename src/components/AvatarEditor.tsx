import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PlayerProfile } from '../types/player';
import { removeMyAvatar, toPlayerServiceError, uploadMyAvatar } from '../services/playerService';

interface Props {
  profile: PlayerProfile;
  onProfileUpdated: (profile: PlayerProfile) => void;
  disabled?: boolean;
  onFeedback?: (message: string) => void;
  onError?: (message: string) => void;
  onUploadSuccess?: () => void;
  onUploadError?: () => void;
}

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function AvatarEditor({
  profile,
  onProfileUpdated,
  disabled = false,
  onFeedback,
  onError,
  onUploadSuccess,
  onUploadError,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);

  const hasPreview = Boolean(previewUrl);
  const busy = disabled || uploading || removing;

  const avatarButtonLabel = useMemo(
    () => (profile.avatarPath ? 'CHANGER MON AVATAR' : 'AJOUTER UN AVATAR'),
    [profile.avatarPath]
  );

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const resetPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateFile = (file: File): boolean => {
    if (!ALLOWED_TYPES.has(file.type)) {
      onError?.('Utilise une image JPG, PNG ou WebP.');
      return false;
    }

    if (file.size > MAX_BYTES) {
      onError?.("L'image selectionnee est trop volumineuse.");
      return false;
    }

    return true;
  };

  const onChooseFile = () => {
    if (busy) return;
    fileInputRef.current?.click();
  };

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onError?.('');
    onFeedback?.('');

    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    if (!validateFile(file)) {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile || busy) return;

    onError?.('');
    onFeedback?.('Envoi de l avatar...');
    setUploading(true);

    try {
      const updatedProfile = await uploadMyAvatar(selectedFile);
      onProfileUpdated(updatedProfile);
      onFeedback?.('Avatar mis a jour.');
      onUploadSuccess?.();
      resetPreview();
    } catch (error) {
      const serviceError = toPlayerServiceError(error);
      onError?.(serviceError.message);
      if (serviceError.code === 'AVATAR_UPLOAD_FAILED') {
        onUploadError?.();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (busy) return;

    onError?.('');
    onFeedback?.('');
    setRemoving(true);

    try {
      const updatedProfile = await removeMyAvatar();
      onProfileUpdated(updatedProfile);
      onFeedback?.('Avatar supprime.');
      resetPreview();
    } catch (error) {
      onError?.(toPlayerServiceError(error).message);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="player-avatar-editor">
      <div className="player-avatar" aria-label="Avatar explorateur">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={`Avatar de ${profile.pseudo}`}
            className="player-avatar-image"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="player-avatar-fallback" aria-hidden="true">🧭</div>
        )}
      </div>

      <div className="player-avatar-actions">
        <div className="result-profile-line">
          <span className="detail-label">Explorateur</span>
          <span className="detail-value">{profile.pseudo}</span>
        </div>

        <button
          type="button"
          className="btn-share expedition-button-secondary"
          onClick={onChooseFile}
          disabled={busy}
        >
          {avatarButtonLabel}
        </button>

        {profile.avatarPath && (
          <button
            type="button"
            className="btn-home expedition-button-secondary"
            onClick={handleRemoveAvatar}
            disabled={busy}
          >
            SUPPRIMER MON AVATAR
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="avatar-file-input"
          onChange={onFileChange}
          disabled={busy}
        />
      </div>

      {hasPreview && previewUrl && (
        <div className="player-avatar-preview">
          <div className="player-avatar-preview-media">
            <img
              src={previewUrl}
              alt="Apercu avatar"
              className="player-avatar-image"
            />
          </div>

          <div className="player-avatar-preview-note">
            Cette image sera visible publiquement dans le classement.
          </div>

          <div className="player-avatar-actions player-avatar-actions-inline">
            <button
              type="button"
              className="btn-save expedition-button-primary"
              onClick={handleConfirmUpload}
              disabled={busy}
            >
              {uploading ? 'ENVOI DE L AVATAR...' : 'CONFIRMER'}
            </button>

            <button
              type="button"
              className="btn-share expedition-button-secondary"
              onClick={onChooseFile}
              disabled={busy}
            >
              CHOISIR UNE AUTRE IMAGE
            </button>

            <button
              type="button"
              className="btn-home expedition-button-secondary"
              onClick={resetPreview}
              disabled={busy}
            >
              ANNULER
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
