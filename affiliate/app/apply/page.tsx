"use client"

import { useState } from "react"
import Link from "next/link"
import { AuthCard } from "@/components/auth/auth-card"
import { AuthFrame } from "@/components/auth/auth-frame"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { supabase } from "@/lib/supabase"

export default function ApplyPage() {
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
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    setError("")
    const response = await fetch("/api/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, accepted }),
    })
    const json = await response.json()
    if (!response.ok) {
      setError(json.error || "Could not submit the application.")
      setBusy(false)
      return
    }
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: form.email.trim().toLowerCase(),
      options: { shouldCreateUser: true },
    })
    setBusy(false)
    if (otpError) {
      setError(otpError.message)
      return
    }
    setDone(true)
  }

  return (
    <AuthFrame>
      <AuthCard
        title="Apply to the Easner Affiliate Program"
        description="We review every application within 48 hours."
        className="max-w-lg"
      >
      {done ? (
        <p className="text-sm text-muted-foreground">
          Check your email for a sign-in code, then open <Link href="/login" className="font-medium text-foreground underline">login</Link>.
        </p>
      ) : (
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          <Field label="Name">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Email">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </Field>
          <Field label="Country">
            <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
          </Field>
          <Field label="Website or social handles">
            <Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </Field>
          <Field label="Audience size">
            <Input value={form.audience_size} onChange={(e) => setForm({ ...form, audience_size: e.target.value })} />
          </Field>
          <Field label="How you'll promote Easner">
            <Textarea value={form.promotion} onChange={(e) => setForm({ ...form, promotion: e.target.value })} required />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
            <span>
              I accept the{" "}
              <a
                href="https://www.easner.com/terms#affiliate-program"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4"
              >
                program terms
              </a>
              .
            </span>
          </label>
          {error ? <p className="text-sm text-destructive-text">{error}</p> : null}
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!accepted}>
            Apply in 2 minutes
          </Button>
        </form>
      )}
      </AuthCard>
    </AuthFrame>
  )
}
