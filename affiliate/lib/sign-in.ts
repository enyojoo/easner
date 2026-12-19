/** Where Apply leaves the address it just sent a code to, so Sign in opens on the code step. Session storage only. */
export const PENDING_EMAIL_KEY = "affiliate:pending-email"

/** Seconds before "Resend code" is offered again. */
export const RESEND_AFTER_SECONDS = 60

/** Plain words for the errors the email code step can hit. Never shows raw provider messages. */
export function signInErrorMessage(message: string | undefined, step: "send" | "verify"): string {
  const text = (message ?? "").toLowerCase()
  if (/rate limit|too many|security purposes/.test(text)) return "Too many tries. Wait a minute, then send a new code."
  if (step === "verify") {
    if (/expired/.test(text)) return "That code has expired. Send a new one."
    return "That code didn’t work. Check it, or send a new one."
  }
  if (/invalid.*email|email.*invalid/.test(text)) return "Enter a valid email address."
  return "Couldn’t send the code. Try again."
}

/** "0:42" for the resend countdown. */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`
}
