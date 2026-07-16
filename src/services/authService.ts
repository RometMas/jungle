import { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

let sessionPromise: Promise<User> | null = null;
let anonymousDisabledLogged = false;

export type AuthServiceErrorCode =
  | 'ANONYMOUS_AUTH_DISABLED'
  | 'AUTH_REQUIRED'
  | 'UNKNOWN_AUTH_ERROR';

export interface AuthServiceError extends Error {
  code: AuthServiceErrorCode;
}

function createAuthServiceError(
  code: AuthServiceErrorCode,
  fallbackMessage: string,
  cause?: unknown
): AuthServiceError {
  const error = new Error(
    cause instanceof Error && cause.message
      ? cause.message
      : fallbackMessage
  ) as AuthServiceError;

  error.code = code;
  return error;
}

function isAnonymousAuthDisabledError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const maybeMessage = (error as { message?: unknown }).message;
  return typeof maybeMessage === 'string'
    && maybeMessage.toLowerCase().includes('anonymous sign-ins are disabled');
}

function logAnonymousDisabledOnce(error: unknown): void {
  if (anonymousDisabledLogged) {
    return;
  }

  anonymousDisabledLogged = true;
  console.error(
    '[AUTH] Les connexions anonymes Supabase ne sont pas activees. ACTION MANUELLE OBLIGATOIRE: Supabase Dashboard -> Authentication -> Providers -> Anonymous -> Enable Anonymous Sign-Ins -> Save.',
    error
  );
}

export function toAuthServiceError(error: unknown): AuthServiceError {
  if (error && typeof error === 'object' && 'code' in error) {
    return error as AuthServiceError;
  }

  if (isAnonymousAuthDisabledError(error)) {
    return createAuthServiceError(
      'ANONYMOUS_AUTH_DISABLED',
      'Les connexions anonymes Supabase ne sont pas activees.',
      error
    );
  }

  if (
    error instanceof Error
    && error.message === 'AUTH_REQUIRED'
  ) {
    return createAuthServiceError('AUTH_REQUIRED', error.message, error);
  }

  return createAuthServiceError(
    'UNKNOWN_AUTH_ERROR',
    'Erreur auth inconnue.',
    error
  );
}

async function createOrRestoreSession(): Promise<User> {
  if (!supabase) {
    throw createAuthServiceError('AUTH_REQUIRED', 'AUTH_REQUIRED');
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw toAuthServiceError(sessionError);
  }

  const existingUser = sessionData.session?.user;
  if (existingUser) {
    return existingUser;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    if (isAnonymousAuthDisabledError(error)) {
      logAnonymousDisabledOnce(error);
      throw createAuthServiceError(
        'ANONYMOUS_AUTH_DISABLED',
        'Les connexions anonymes Supabase ne sont pas activees.',
        error
      );
    }

    throw toAuthServiceError(error ?? new Error('AUTH_REQUIRED'));
  }

  return data.user;
}

export function ensureAnonymousSession(): Promise<User> {
  if (!sessionPromise) {
    sessionPromise = createOrRestoreSession().catch((error) => {
      sessionPromise = null;
      throw error;
    });
  }

  return sessionPromise;
}
