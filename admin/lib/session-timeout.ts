/**
 * Session limits for the website admin (OffBlogAuth "Session ended"): a member is signed out 8 hours after signing in,
 * or after 60 minutes with no activity. The sign-in page then says why, and that drafts are saved (autosave keeps
 * them on the server).
 *
 * Times are kept in localStorage so every open tab shares them; the reason survives sign-out (which clears
 * sessionStorage) so the sign-in card can show it once.
 */
export const ABSOLUTE_LIMIT_MS = 8 * 60 * 60 * 1000
export const IDLE_LIMIT_MS = 60 * 60 * 1000

export type SessionEndReason = "absolute" | "idle"

export const SESSION_STARTED_KEY = "easner_admin_session_started_at"
export const SESSION_ACTIVE_KEY = "easner_admin_session_active_at"
export const SESSION_ENDED_KEY = "easner_admin_session_ended"

/** Why this session should end now, or null while it may continue. Missing times never end a session. */
export function sessionEndReason(now: number, startedAt: number | null, lastActiveAt: number | null): SessionEndReason | null {
  if (startedAt !== null && now - startedAt >= ABSOLUTE_LIMIT_MS) return "absolute"
  if (lastActiveAt !== null && now - lastActiveAt >= IDLE_LIMIT_MS) return "idle"
  return null
}

export function sessionEndedMessage(reason: SessionEndReason): string {
  return reason === "absolute"
    ? "You were signed out after 8 hours. Your drafts are saved."
    : "You were signed out after 60 minutes without activity. Your drafts are saved."
}

export function isSessionEndReason(value: unknown): value is SessionEndReason {
  return value === "absolute" || value === "idle"
}

function readTime(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(key)
    const value = raw === null ? NaN : Number(raw)
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

function writeTime(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, String(value))
  } catch {
    // Blocked storage: the limits can't be tracked in this browser; Supabase's own expiry still applies.
  }
}

/** Starts the clock for a fully signed-in session, unless one is already running. */
export function markSessionStarted(now = Date.now()): void {
  if (typeof window === "undefined") return
  if (readTime(SESSION_STARTED_KEY) === null) writeTime(SESSION_STARTED_KEY, now)
  writeTime(SESSION_ACTIVE_KEY, now)
}

export function markSessionActive(now = Date.now()): void {
  if (typeof window === "undefined") return
  writeTime(SESSION_ACTIVE_KEY, now)
}

export function currentSessionEndReason(now = Date.now()): SessionEndReason | null {
  if (typeof window === "undefined") return null
  return sessionEndReason(now, readTime(SESSION_STARTED_KEY), readTime(SESSION_ACTIVE_KEY))
}

/** Clears the clock. With a reason, leaves it for the sign-in card. */
export function endSessionClock(reason: SessionEndReason | null): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(SESSION_STARTED_KEY)
    window.localStorage.removeItem(SESSION_ACTIVE_KEY)
    if (reason) window.localStorage.setItem(SESSION_ENDED_KEY, reason)
  } catch {
    // Nothing persisted.
  }
}

/** Reads and forgets the reason the last session ended, so the notice shows once. */
export function takeSessionEndedReason(): SessionEndReason | null {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(SESSION_ENDED_KEY)
    window.localStorage.removeItem(SESSION_ENDED_KEY)
    return isSessionEndReason(value) ? value : null
  } catch {
    return null
  }
}
