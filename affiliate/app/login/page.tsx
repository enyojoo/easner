"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AuthCard } from "@/components/auth/auth-card"
import { AuthFrame } from "@/components/auth/auth-frame"
import { OtpInput } from "@/components/auth/otp-input"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/auth-context"

export default function LoginPage() {
  const router = useRouter()
  const { refresh } = useAuth()
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"email" | "code">("email")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const send = async () => {
    setBusy(true)
    setError("")
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true },
    })
    setBusy(false)
    if (otpError) {
      setError(otpError.message)
      return
    }
    setStep("code")
  }

  const verify = async () => {
    setBusy(true)
    setError("")
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code,
      type: "email",
    })
    setBusy(false)
    if (verifyError) {
      setError("That code didn't work. Check it, or send a new one.")
      return
    }
    await refresh()
    router.replace("/")
  }

  return (
    <AuthFrame>
      <AuthCard title="Affiliate sign in" description="We'll email you a 6-digit code." spacious>
        {step === "email" ? (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              void send()
            }}
          >
            <Field label="Email">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            {error ? <p className="text-sm text-destructive-text">{error}</p> : null}
            <Button type="submit" size="lg" className="w-full" loading={busy}>
              Send code
            </Button>
          </form>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              void verify()
            }}
          >
            <OtpInput value={code} onChange={setCode} ariaLabel="Email code" autoFocus />
            {error ? <p className="text-sm text-destructive-text">{error}</p> : null}
            <Button type="submit" size="lg" className="w-full" loading={busy} disabled={code.length !== 6}>
              Sign in
            </Button>
          </form>
        )}
      </AuthCard>
    </AuthFrame>
  )
}
