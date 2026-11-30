// The two modes of the auth screen, and the router state it can receive: the email typed on the other
// mode, and the "session ended" note set by the login guard (plan auth.md 2.3).

export type AuthMode = 'login' | 'signup';

export interface AuthLocationState {
  email?: string;
  sessionEnded?: boolean;
}

/** Router state can be anything (or nothing), so read only the fields we expect. */
export function readAuthState(state: unknown): AuthLocationState {
  if (typeof state !== 'object' || state === null) return {};
  const { email, sessionEnded } = state as Record<string, unknown>;
  return {
    email: typeof email === 'string' ? email : undefined,
    sessionEnded: sessionEnded === true,
  };
}
