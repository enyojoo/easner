"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AuthCard } from "@/components/auth/auth-card"
import { AuthFrame } from "@/components/auth/auth-frame"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CountryPicker } from "@/components/auth/country-picker"
import { PENDING_EMAIL_KEY } from "@/lib/sign-in"
import { supabase } from "@/lib/supabase"

export default function ApplyPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: "",
    email: "",
    country: "",
    website: "",
    audience_size: "",
    promotion: "",
  })
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    setError("")
    const email = form.email.trim().toLowerCase()
    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, email, accepted }),
      })
      const json = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        setError(json.error || "Couldn’t send your application. Try again.")
        return
      }
      const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })
      if (otpError) {
        setError("Your application is in, but the sign-in code didn’t send. Sign in to get a new one.")
        return
      }
      // The code step reads this on the next page, so the email never goes into the URL.
      window.sessionStorage.setItem(PENDING_EMAIL_KEY, email)
      router.push("/login")
    } catch {
      setError("Couldn’t reach Easner. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: event.target.value })

  return (
    <AuthFrame>
      <AuthCard
        title="Apply to the Easner affiliate program"
        description="Earn 20% of what the businesses you refer pay Easner, for 12 months. We review every application within 48 hours."
        className="max-w-lg"
      >
        <form
          className="mt-2 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          <Field label="Full name">
            <Input value={form.name} onChange={set("name")} autoComplete="name" required />
          </Field>
          <Field label="Email" hint="We email a 6-digit code to this address to sign you in.">
            <Input type="email" value={form.email} onChange={set("email")} autoComplete="email" required />
          </Field>
          <Field label="Country" hint="Where you live. We pay you through your Easner account, so you can apply only from a country where you can open one.">
            <CountryPicker value={form.country} onChange={(code) => setForm((prev) => ({ ...prev, country: code }))} />
          </Field>
          <Field label="Website or social handles" optional>
            <Input value={form.website} onChange={set("website")} placeholder="yoursite.com, @handle" />
          </Field>
          <Field label="Audience size" optional>
            <Input value={form.audience_size} onChange={set("audience_size")} placeholder="About 5,000 newsletter readers" />
          </Field>
          <Field label="How you’ll promote Easner">
            <Textarea value={form.promotion} onChange={set("promotion")} required />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
            <span>
              I accept the{" "}
              <a
                href="https://www.easner.com/terms#affiliate-program"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary-text underline underline-offset-4"
              >
                program terms
              </a>
              .
            </span>
          </label>
          <p role="alert" aria-live="polite" className="min-h-5 text-sm text-destructive-text">
            {error}
          </p>
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!accepted}>
            Send application
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already applied?{" "}
            <Link href="/login" className="font-medium text-primary-text underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </AuthCard>
    </AuthFrame>
  )
}
