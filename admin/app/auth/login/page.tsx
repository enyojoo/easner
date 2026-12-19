"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Info } from "lucide-react"
import { BrandLogo } from "@easner/shared"
import { AuthCard } from "@/components/auth/auth-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { OtpInput } from "@/components/auth/otp-input"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { ADMIN_HOME } from "@/lib/nav-config"
import { supabase } from "@/lib/supabase"
import { endSessionClock, sessionEndedMessage, takeSessionEndedReason } from "@/lib/session-timeout"
import { ROLE_LABEL, isAdminRole } from "@/lib/roles"

/**
 * Sign-in (OffAuth, admin variant): email → 6-digit email code → authenticator (set up once, then a code every
 * sign-in). Membership comes from the admin_members allowlist; anyone else sees "No access".
 */

type EmailStep = "email" | "code"
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const FACTOR_NAME = "Easner"

type Enrollment = { factorId: string; qrCode: string; secret: string }

/** Seconds before "Send a new code" is offered again. */
const RESEND_SECONDS = 60
/** Wrong email codes before the code is treated as spent (OffBlogAuth). */
const MAX_CODE_TRIES = 5
const WRONG_AUTHENTICATOR_CODE = "That code did not match. Try the current code."
const TOO_MANY_TRIES = "Too many tries. Send a new code."
/** An invited member lands on My profile after their first sign-in. Kept across the steps in this tab. */
const INVITE_LANDING_KEY = "easner_admin_invite_landing"

type Invite = { by: string; role: string }

/**
 * The invite email links to /auth/login?invite=1&by=<inviter>&role=<role>. These only label the card; access is
 * still decided by admin_invites in the database on the first sign-in.
 */
function readInvite(): Invite | null {
  if (typeof window === "undefined") return null
  const params = new URLSearchParams(window.location.search)
  if (params.get("invite") !== "1") return null
  const by = (params.get("by") ?? "").trim().slice(0, 80)
  const role = params.get("role") ?? ""
  return { by, role: isAdminRole(role) ? ROLE_LABEL[role].toLowerCase() : "" }
}

const formatCountdown = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

function authErrorText(error: { message?: string; status?: number; code?: string } | null, fallback: string): string {
  if (!error) return fallback
  if (error.status === 429 || error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") {
    return "Too many attempts. Wait a minute, then try again."
  }
  if (error.code === "otp_expired" || /expired|invalid/i.test(error.message ?? "")) {
    return "That code didn’t work. Check it, or send a new one."
  }
  return fallback
}

export default function LoginPage() {
  const router = useRouter()
  const { user, access, hasVerifiedFactor, refresh, signOut } = useAuth()
  const [emailStep, setEmailStep] = useState<EmailStep>("email")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [twoFactorOn, setTwoFactorOn] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const [wrongTries, setWrongTries] = useState(0)
  const [ended, setEnded] = useState<string | null>(null)
  const [invite, setInvite] = useState<Invite | null>(null)
  const enrolling = useRef(false)
  const verifying = useRef(false)

  // Read once on mount: why the last session ended (shown once), and the invite the email link carries.
  useEffect(() => {
    const reason = takeSessionEndedReason()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read from storage after mount, so the server render matches.
    if (reason) setEnded(sessionEndedMessage(reason))
    const fromLink = readInvite()
    if (fromLink) {
      setInvite(fromLink)
      try {
        window.sessionStorage.setItem(INVITE_LANDING_KEY, "1")
      } catch {
        // Blocked storage: the member lands on Overview instead of My profile.
      }
    }
  }, [])

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = window.setTimeout(() => setResendIn((left) => left - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const needsMfa = access === "needs-mfa"
  const mfaStep: "enroll" | "verify" | null = needsMfa ? (hasVerifiedFactor ? "verify" : "enroll") : null

  const goHome = useCallback(() => {
    let invited = false
    try {
      invited = window.sessionStorage.getItem(INVITE_LANDING_KEY) === "1"
      window.sessionStorage.removeItem(INVITE_LANDING_KEY)
    } catch {
      invited = false
    }
    router.replace(invited ? "/authors/me" : ADMIN_HOME)
  }, [router])

  useEffect(() => {
    if (access === "ready" && !twoFactorOn) goHome()
  }, [access, twoFactorOn, goHome])

  // First sign-in: create the authenticator factor and show its QR code. Abandoned set-ups are cleared first.
  useEffect(() => {
    if (mfaStep !== "enroll" || enrollment || enrolling.current) return
    enrolling.current = true
    void (async () => {
      const { data: factors } = await supabase.auth.mfa.listFactors()
      for (const factor of factors?.all ?? []) {
        if (factor.factor_type === "totp" && factor.status !== "verified") {
          await supabase.auth.mfa.unenroll({ factorId: factor.id })
        }
      }
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: FACTOR_NAME })
      enrolling.current = false
      if (enrollError || !data) {
        setError("Couldn’t start the authenticator set-up. Reload the page to try again.")
        return
      }
      setEnrollment({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret })
    })()
  }, [mfaStep, enrollment])

  const sendCode = async () => {
    const normalized = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(normalized)) {
      setError("Enter your work email.")
      return
    }
    setBusy(true)
    setError("")
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: { shouldCreateUser: true },
    })
    setBusy(false)
    // An email with no invite is refused by the signup hook. Say the same thing either way, so this form can't be
    // used to find out who is on the team; only a rate limit is named.
    if (otpError) {
      const refusedByHook = otpError.status === 400 || otpError.status === 403 || otpError.status === 422
      const rateLimited = otpError.status === 429 || /rate limit/i.test(otpError.message)
      if (rateLimited || !refusedByHook) {
        setError(rateLimited ? authErrorText(otpError, "") : "Couldn’t reach the sign-in service. Check your connection and try again.")
        return
      }
    }
    setEmail(normalized)
    setCode("")
    setWrongTries(0)
    setResendIn(RESEND_SECONDS)
    setEmailStep("code")
  }

  const verifyEmailCode = useCallback(
    async (digits: string) => {
      if (verifying.current) return
      verifying.current = true
      setBusy(true)
      setError("")
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: digits, type: "email" })
      if (verifyError) {
        verifying.current = false
        setBusy(false)
        setCode("")
        const tries = wrongTries + 1
        setWrongTries(tries)
        setError(
          tries >= MAX_CODE_TRIES ? TOO_MANY_TRIES : authErrorText(verifyError, "That code didn’t work. Check it, or send a new one."),
        )
        return
      }
      // A fresh sign-in starts a fresh 8-hour clock, whatever an earlier session left behind.
      endSessionClock(null)
      await refresh()
      verifying.current = false
      setBusy(false)
      setCode("")
    },
    [email, refresh, wrongTries],
  )

  const verifyAuthenticator = useCallback(
    async (digits: string) => {
      if (verifying.current) return
      let factorId = enrollment?.factorId ?? null
      if (!factorId) {
        const { data } = await supabase.auth.mfa.listFactors()
        factorId = data?.totp.find((factor) => factor.status === "verified")?.id ?? null
      }
      if (!factorId) {
        setError("Couldn’t find your authenticator. Reload the page to try again.")
        return
      }
      verifying.current = true
      setBusy(true)
      setError("")
      const { error: mfaError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: digits })
      if (mfaError) {
        verifying.current = false
        setBusy(false)
        setCode("")
        const rateLimited = mfaError.status === 429 || /rate limit/i.test(mfaError.message ?? "")
        setError(rateLimited ? authErrorText(mfaError, WRONG_AUTHENTICATOR_CODE) : WRONG_AUTHENTICATOR_CODE)
        return
      }
      // First set-up: confirm two-factor is on before opening the admin.
      if (enrollment) setTwoFactorOn(true)
      const next = await refresh()
      verifying.current = false
      setBusy(false)
      setCode("")
      if (next === "ready" && !enrollment) goHome()
    },
    [enrollment, refresh, goHome],
  )

  const codeSpent = !mfaStep && wrongTries >= MAX_CODE_TRIES

  const submitCode = (digits: string) => {
    if (digits.length !== 6 || codeSpent) return
    if (mfaStep) void verifyAuthenticator(digits)
    else void verifyEmailCode(digits)
  }

  // The sixth digit verifies at once; Verify is there for anyone who expects a button.
  const onCodeChange = (digits: string) => {
    setCode(digits)
    if (error && !codeSpent) setError("")
    submitCode(digits)
  }

  const verifyButton = (
    <Button
      type="button"
      variant="primary"
      size="lg"
      className="w-full"
      disabled={code.length !== 6 || codeSpent}
      loading={busy}
      loadingLabel="Verifying…"
      onClick={() => submitCode(code)}
    >
      Verify
    </Button>
  )

  const startOver = async () => {
    await signOut()
    setEnrollment(null)
    setTwoFactorOn(false)
    setWrongTries(0)
    setEmailStep("email")
    setCode("")
    setError("")
  }

  const page = (card: React.ReactNode) => (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-6 py-12">
      <BrandLogo size="lg" className="h-8 w-auto" />
      {card}
    </main>
  )

  // Hold a blank frame while the session resolves or the shell opens. The logo lives in `page`, so showing it
  // here flashes the mark alone before the card.
  if (twoFactorOn && access === "ready") {
    return page(
      <AuthCard title="Two-factor is on" description="You’ll enter a code from your authenticator app each time you sign in.">
        <p className="text-center text-sm text-muted-foreground">
          Keep your authenticator app backed up. If you lose your phone, ask an Owner to get you back in.
        </p>
        <Button type="button" variant="primary" size="lg" className="w-full" onClick={goHome}>
          Continue
        </Button>
      </AuthCard>,
    )
  }

  if (access === "loading" || access === "ready") {
    return <main className="min-h-dvh bg-background" />
  }

  if (access === "no-access") {
    return page(
      <AuthCard title="This email can’t use the admin" description="The website admin is for Easner’s content team.">
        <p className="text-center text-sm text-muted-foreground">
          If you should have access, ask an Owner to invite you from Settings → Team.
        </p>
        {user?.email ? (
          <p className="text-center text-xs text-muted-foreground">
            Signed in as <span className="text-foreground">{user.email}</span>
          </p>
        ) : null}
        <div className="grid gap-2">
          <Button type="button" variant="primary" size="lg" className="w-full" onClick={() => void signOut()}>
            Sign out
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={() => void startOver()}>
            Back to sign in
          </Button>
        </div>
      </AuthCard>,
    )
  }

  const codeError = (
    <div id="admin-code-error" role="alert" className="min-h-5 text-center text-xs text-destructive-text">
      {error}
    </div>
  )

  if (mfaStep === "enroll") {
    return page(
      <AuthCard
        title="Set up two-factor"
        description="Scan the code with an authenticator app (1Password, Google Authenticator, Authy), then enter the 6-digit code it shows."
      >
        {enrollment ? (
          <div className="grid gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- an SVG data URL from Supabase Auth */}
            <img src={enrollment.qrCode} alt="QR code for your authenticator app" className="mx-auto size-44 rounded-md bg-card" />
            <p className="text-center text-xs text-muted-foreground">Can’t scan it? Enter this key instead:</p>
            <p className="break-all rounded-md border border-border bg-muted px-3.5 py-3 text-center font-mono text-[13px]">
              {enrollment.secret}
            </p>
          </div>
        ) : (
          <div className="mx-auto size-44 animate-pulse rounded-md bg-muted" aria-busy="true" aria-label="Preparing" />
        )}
        <OtpInput
          ariaLabel="Authenticator code"
          value={code}
          onChange={onCodeChange}
          disabled={busy || !enrollment}
          invalid={Boolean(error)}
          describedBy="admin-code-error"
        />
        {codeError}
        <div className="grid gap-2">
          {verifyButton}
          <Button type="button" variant="ghost" className="w-full" onClick={() => void startOver()}>
            Use a different account
          </Button>
        </div>
      </AuthCard>,
    )
  }

  if (mfaStep === "verify") {
    return page(
      <AuthCard title="Enter your authenticator code" description="Open your authenticator app and enter the 6-digit code for Easner Website Admin.">
        <OtpInput
          ariaLabel="Authenticator code"
          value={code}
          onChange={onCodeChange}
          disabled={busy}
          invalid={Boolean(error)}
          describedBy="admin-code-error"
          autoFocus
        />
        {codeError}
        <div className="grid gap-2">
          {verifyButton}
          <Button type="button" variant="ghost" className="w-full" onClick={() => void startOver()}>
            Use a different account
          </Button>
        </div>
      </AuthCard>,
    )
  }

  if (emailStep === "code") {
    return page(
      <AuthCard
        title="Check your email"
        description={
          <>
            If <span className="text-foreground">{email}</span> has access, we sent it a 6-digit code. It expires in 10
            minutes.
          </>
        }
      >
        <OtpInput
          ariaLabel="Email code"
          value={code}
          onChange={onCodeChange}
          disabled={busy || codeSpent}
          invalid={Boolean(error)}
          describedBy="admin-code-error"
          autoFocus
        />
        {codeError}
        <div className="grid gap-2">
          {verifyButton}
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={busy || resendIn > 0}
            onClick={() => void sendCode()}
            aria-live="polite"
          >
            {resendIn > 0 ? `Send a new code in ${formatCountdown(resendIn)}` : "Send a new code"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              setEmailStep("email")
              setCode("")
              setError("")
            }}
          >
            Use a different email
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">No code? Ask an owner to check you’re on the team.</p>
      </AuthCard>,
    )
  }

  const endedNotice = ended ? (
    <Alert variant="info">
      <Info aria-hidden />
      <AlertDescription>{ended}</AlertDescription>
    </Alert>
  ) : null

  return page(
    <AuthCard
      title={invite ? "You’re invited" : "Sign in"}
      description={
        invite ? (
          <>
            {invite.by ? <span className="text-foreground">{invite.by}</span> : "An Owner"} invited you to the Easner website admin
            {invite.role ? ` as ${/^[aeiou]/.test(invite.role) ? "an" : "a"} ${invite.role}` : ""}. Sign in with the email the
            invite went to.
          </>
        ) : (
          "Easner website admin"
        )
      }
      spacious
    >
      {endedNotice}
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          void sendCode()
        }}
      >
        <Field label="Work email" error={error || undefined}>
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            autoFocus
            required
            disabled={busy}
          />
        </Field>
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy} loadingLabel="Sending…">
          Email me a code
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {invite
            ? "No passwords. We email a 6-digit code, then you set up an authenticator app and your author profile."
            : "No passwords. We email a 6-digit code to sign in."}
        </p>
      </form>
    </AuthCard>,
  )
}
