/**
 * Domain-level error wrapping a Supabase/Postgrest failure. Carries the
 * original payload via `cause` so callers can branch on `.code` if needed.
 */
export class ServiceError extends Error {
  readonly code: string;
  readonly cause?: unknown;

  constructor(message: string, code = 'unknown', cause?: unknown) {
    super(friendlyMessage(message, code));
    this.name = 'ServiceError';
    this.code = code;
    this.cause = cause;
  }
}

function friendlyMessage(message: string, code: string): string {
  if (code === '23505') return 'Cette valeur existe déjà.';
  if (code === '23503') return 'Référence invalide.';
  if (code === '42501') return "Vous n'avez pas les droits requis.";
  return message;
}
