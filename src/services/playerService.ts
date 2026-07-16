import { PostgrestError } from '@supabase/supabase-js';
import { ensureAnonymousSession, toAuthServiceError } from './authService';
import { supabase } from './supabase';
import { PlayerProfile, PlayerServiceError, SaveMyBestScoreInput } from '../types/player';

const AVATAR_BUCKET = 'player-avatars';
const AVATAR_MAX_FILE_SIZE = 4 * 1024 * 1024;
const AVATAR_ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

interface PlayerProfileRow {
  user_id: string;
  pseudo: string;
  best_score: number;
  accuracy: number;
  max_combo: number;
  pseudo_change_count: number;
  last_pseudo_changed_at: string | null;
  next_pseudo_change_at: string | null;
  can_change_pseudo: boolean;
  has_free_pseudo_change: boolean;
  avatar_path: string | null;
  avatar_updated_at: string | null;
}

function isAvatarMimeTypeAllowed(type: string): boolean {
  return AVATAR_ALLOWED_MIME_TYPES.has(type);
}

function buildAvatarPath(userId: string): string {
  return `${userId}/avatar.webp`;
}

export function getAvatarPublicUrl(
  avatarPath: string | null,
  avatarUpdatedAt?: string | null
): string | null {
  if (!supabase || !avatarPath) {
    return null;
  }

  const { data } = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl(avatarPath);

  const version = avatarUpdatedAt
    ? new Date(avatarUpdatedAt).getTime()
    : 0;

  return `${data.publicUrl}?v=${version}`;
}

async function loadImageBitmap(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file);
  } catch {
    throw parseServiceError({ message: 'AVATAR_PROCESSING_FAILED' } as PostgrestError);
  }
}

export async function prepareAvatarImage(file: File): Promise<Blob> {
  if (!isAvatarMimeTypeAllowed(file.type)) {
    throw parseServiceError({ message: 'AVATAR_FORMAT_INVALID' } as PostgrestError);
  }

  if (file.size > AVATAR_MAX_FILE_SIZE) {
    throw parseServiceError({ message: 'AVATAR_FILE_TOO_LARGE' } as PostgrestError);
  }

  let image: ImageBitmap | null = null;

  try {
    image = await loadImageBitmap(file);

    if (!image.width || !image.height) {
      throw new Error('INVALID_DIMENSIONS');
    }

    const sourceSide = Math.min(image.width, image.height);
    const sourceX = Math.floor((image.width - sourceSide) / 2);
    const sourceY = Math.floor((image.height - sourceSide) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('NO_CANVAS_CONTEXT');
    }

    ctx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceSide,
      sourceSide,
      0,
      0,
      256,
      256
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/webp', 0.82);
    });

    if (!blob || blob.size === 0) {
      throw new Error('WEBP_EXPORT_FAILED');
    }

    if (blob.size > AVATAR_MAX_FILE_SIZE) {
      throw parseServiceError({ message: 'AVATAR_FILE_TOO_LARGE' } as PostgrestError);
    }

    if (blob.type !== 'image/webp') {
      throw new Error('WEBP_TYPE_MISMATCH');
    }

    return blob;
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error) {
      throw error;
    }

    throw parseServiceError({ message: 'AVATAR_PROCESSING_FAILED' } as PostgrestError);
  } finally {
    image?.close();
  }
}

function mapProfileRow(row: PlayerProfileRow): PlayerProfile {
  return {
    userId: row.user_id,
    pseudo: row.pseudo,
    bestScore: row.best_score,
    accuracy: row.accuracy,
    maxCombo: row.max_combo,
    pseudoChangeCount: row.pseudo_change_count,
    lastPseudoChangedAt: row.last_pseudo_changed_at,
    nextPseudoChangeAt: row.next_pseudo_change_at,
    canChangePseudo: row.can_change_pseudo,
    hasFreePseudoChange: row.has_free_pseudo_change,
    avatarPath: row.avatar_path,
    avatarUpdatedAt: row.avatar_updated_at,
    avatarUrl: getAvatarPublicUrl(row.avatar_path, row.avatar_updated_at),
  };
}

function parseServiceError(error: unknown): PlayerServiceError {
  const fallback: PlayerServiceError = {
    code: 'UNKNOWN_ERROR',
    nextPseudoChangeAt: null,
    message: 'Une erreur est survenue. Reessaie dans un instant.',
  };

  if (!error || typeof error !== 'object') {
    return fallback;
  }

  if ('code' in error && typeof (error as { code?: unknown }).code === 'string') {
    const authCode = (error as { code: string }).code;
    if (authCode === 'ANONYMOUS_AUTH_DISABLED') {
      return {
        code: 'ANONYMOUS_AUTH_DISABLED',
        nextPseudoChangeAt: null,
        message: "Impossible d'initialiser ton profil d'explorateur. Reessaie dans quelques instants.",
      };
    }

    if (authCode === 'AUTH_REQUIRED') {
      return {
        code: 'AUTH_REQUIRED',
        nextPseudoChangeAt: null,
        message: "Impossible d'identifier ce navigateur.",
      };
    }
  }

  const pgError = error as PostgrestError;
  const code = (pgError.message || '').trim();
  const nextPseudoChangeAt = pgError.details || null;

  if (code === 'AUTH_REQUIRED') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Impossible d'identifier ce navigateur.",
    };
  }

  if (code === 'PSEUDO_INVALID') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: 'Le pseudo doit contenir entre 3 et 20 caracteres.',
    };
  }

  if (code === 'PSEUDO_ALREADY_TAKEN') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Ce nom d'explorateur est deja utilise.",
    };
  }

  if (code === 'PLAYER_NOT_FOUND') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Cree d'abord ton profil d'explorateur.",
    };
  }

  if (code === 'PSEUDO_CHANGE_COOLDOWN') {
    const dateText = nextPseudoChangeAt
      ? new Date(nextPseudoChangeAt).toLocaleString('fr-FR')
      : '';

    return {
      code,
      nextPseudoChangeAt,
      message: dateText
        ? `Tu pourras modifier ton pseudo a partir du ${dateText}.`
        : 'Tu pourras modifier ton pseudo apres le delai de 30 jours.',
    };
  }

  if (code === 'SCORE_INVALID') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: 'Le score recu est invalide.',
    };
  }

  if (code === 'AVATAR_FILE_TOO_LARGE') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "L'image selectionnee est trop volumineuse.",
    };
  }

  if (code === 'AVATAR_FORMAT_INVALID') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: 'Utilise une image JPG, PNG ou WebP.',
    };
  }

  if (code === 'AVATAR_PROCESSING_FAILED') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Impossible de preparer cette image.",
    };
  }

  if (code === 'AVATAR_UPLOAD_FAILED') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Impossible d'envoyer l'avatar.",
    };
  }

  if (code === 'AVATAR_PATH_INVALID') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Le chemin de l'avatar est invalide.",
    };
  }

  if (code === 'AVATAR_REMOVE_FAILED') {
    return {
      code,
      nextPseudoChangeAt: null,
      message: "Impossible de supprimer l'avatar.",
    };
  }

  return fallback;
}

async function rpcProfile(functionName: string, args?: Record<string, unknown>): Promise<PlayerProfile | null> {
  if (!supabase) {
    throw parseServiceError({ message: 'AUTH_REQUIRED' } as PostgrestError);
  }

  try {
    await ensureAnonymousSession();
  } catch (error) {
    throw parseServiceError(toAuthServiceError(error));
  }

  const { data, error } = await supabase.rpc(functionName, args);
  if (error) {
    throw parseServiceError(error);
  }

  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }

  return mapProfileRow(data[0] as PlayerProfileRow);
}

export async function getMyPlayerProfile(): Promise<PlayerProfile | null> {
  return rpcProfile('get_my_player_profile');
}

export async function saveMyBestScore(input: SaveMyBestScoreInput): Promise<PlayerProfile> {
  const profile = await rpcProfile('save_my_best_score', {
    requested_pseudo: input.pseudo,
    requested_score: input.results.score,
    requested_accuracy: input.results.accuracy,
    requested_max_combo: input.results.maxCombo,
  });

  if (!profile) {
    throw parseServiceError({ message: 'PLAYER_NOT_FOUND' } as PostgrestError);
  }

  return profile;
}

export async function changeMyPseudo(newPseudo: string): Promise<PlayerProfile> {
  const profile = await rpcProfile('change_my_pseudo', {
    requested_pseudo: newPseudo,
  });

  if (!profile) {
    throw parseServiceError({ message: 'PLAYER_NOT_FOUND' } as PostgrestError);
  }

  return profile;
}

export async function uploadMyAvatar(file: File): Promise<PlayerProfile> {
  if (!supabase) {
    throw parseServiceError({ message: 'AUTH_REQUIRED' } as PostgrestError);
  }

  let user;
  try {
    user = await ensureAnonymousSession();
  } catch (error) {
    throw parseServiceError(toAuthServiceError(error));
  }
  const avatarPath = buildAvatarPath(user.id);
  const avatarBlob = await prepareAvatarImage(file);

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(avatarPath, avatarBlob, {
      contentType: 'image/webp',
      cacheControl: '3600',
      upsert: true,
    });

  if (uploadError) {
    throw parseServiceError({ message: 'AVATAR_UPLOAD_FAILED' } as PostgrestError);
  }

  try {
    const profile = await rpcProfile('set_my_avatar', {
      requested_avatar_path: avatarPath,
    });

    if (!profile) {
      throw parseServiceError({ message: 'PLAYER_NOT_FOUND' } as PostgrestError);
    }

    return profile;
  } catch (error) {
    await supabase.storage.from(AVATAR_BUCKET).remove([avatarPath]);
    throw error;
  }
}

export async function removeMyAvatar(): Promise<PlayerProfile> {
  if (!supabase) {
    throw parseServiceError({ message: 'AUTH_REQUIRED' } as PostgrestError);
  }

  let user;
  try {
    user = await ensureAnonymousSession();
  } catch (error) {
    throw parseServiceError(toAuthServiceError(error));
  }
  const avatarPath = buildAvatarPath(user.id);

  await supabase.storage
    .from(AVATAR_BUCKET)
    .remove([avatarPath]);

  const profile = await rpcProfile('remove_my_avatar');
  if (!profile) {
    throw parseServiceError({ message: 'PLAYER_NOT_FOUND' } as PostgrestError);
  }

  return profile;
}

export function toPlayerServiceError(error: unknown): PlayerServiceError {
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    return error as PlayerServiceError;
  }

  return parseServiceError(error);
}
