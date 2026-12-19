"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AuthCard } from "@/components/auth/auth-card"
import { AuthFrame } from "@/components/auth/auth-frame"
import { OtpInput } from "@/components/auth/otp-input"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { PENDING_EMAIL_KEY, RESEND_AFTER_SECONDS, formatCountdown, signInErrorMessage } from "@/lib/sign-in"
import { supabase } from "@/lib/supabase"

export default function LoginPage() {
  const router = useRouter()
  const { access, refresh } = useAuth()
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"email" | "code">("email")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [resendIn, setResendIn] = useState(0)

  // Already signed in: go straight to the dashboard.
  useEffect(() => {
    if (access === "ready") router.replace("/")
  }, [access, router])

  // Arriving from Apply: the code was just sent to this address.
  useEffect(() => {
    const pending = window.sessionStorage.getItem(PENDING_EMAIL_KEY)
    if (!pending) return
    window.sessionStorage.removeItem(PENDING_EMAIL_KEY)
    // Reading session storage is only possible after mount; the prerendered page has no email.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEmail(pending)
    setStep("code")
    setResendIn(RESEND_AFTER_SECONDS)
  }, [])

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = window.setTimeout(() => setResendIn((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const send = async () => {
    setBusy(true)
    setError("")
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true },
    })
    setBusy(false)
    if (otpError) {
      setError(signInErrorMessage(otpError.message, "send"))
      return
    }
    setCode("")
    setStep("code")
    setResendIn(RESEND_AFTER_SECONDS)
  }

  const verify = async (token: string) => {
    setBusy(true)
    setError("")
    const { error: verifyError } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token, type: "email" })
    if (verifyError) {
      setBusy(false)
      setCode("")
      setError(signInErrorMessage(verifyError.message, "verify"))
      return
    }
    await refresh()
    router.replace("/")
  }

  return (
    <AuthFrame>
      {step === "email" ? (
        <AuthCard title="Sign in" description="Easner affiliate portal" spacious>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              void send()
            }}
          >
            <Field label="Email" hint="No passwords. We email a 6-digit code to sign in.">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </Field>
            <p role="alert" aria-live="polite" className="min-h-5 text-sm text-destructive-text">
              {error}
            </p>
            <Button type="submit" size="lg" className="w-full" loading={busy}>
              Email me a code
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Not an affiliate yet?{" "}
              <Link href="/apply" className="font-medium text-primary-text underline-offset-4 hover:underline">
                Apply
              </Link>
            </p>
          </form>
        </AuthCard>
      ) : (
        <AuthCard title="Check your email" description={<>We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. It expires in 10 minutes.</>}>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (code.length === 6) void verify(code)
            }}
          >
            <OtpInput
              value={code}
              onChange={(next) => {
                setCode(next)
                if (next.length === 6 && !busy) void verify(next)
              }}
              ariaLabel="Email code"
              invalid={Boolean(error)}
              describedBy="login-code-error"
              autoFocus
            />
            <p id="login-code-error" role="alert" aria-live="polite" className="min-h-5 text-center text-sm text-destructive-text">
              {error}
            </p>
            <Button type="submit" size="lg" className="w-full" loading={busy} disabled={code.length !== 6}>
              Verify
            </Button>
            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStep("email")
                  setCode("")
                  setError("")
                }}
              >
                Use a different email
              </Button>
              {resendIn > 0 ? (
                <span className="text-sm tabular-nums text-muted-foreground">Resend in {formatCountdown(resendIn)}</span>
              ) : (
                <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void send()}>
                  Resend code
                </Button>
              )}
            </div>
          </form>
        </AuthCard>
      )}
    </AuthFrame>
  )
}
