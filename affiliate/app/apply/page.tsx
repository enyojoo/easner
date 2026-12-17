"use client"

import { useState } from "react"
import Link from "next/link"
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
    <main className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-2xl font-semibold">Apply to the Easner Affiliate Program</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Every post with your link needs "#ad" or "I earn a commission if you sign up". Don't run paid ads on the Easner
        name. Don't refer yourself or businesses you control. Don't make claims about stablecoins, crypto or the GENIUS
        Act. Don't give financial advice or fill in anyone's sign-up.
      </p>
      {done ? (
        <p className="mt-6 text-sm">
          Check your email for a sign-in code, then open <Link href="/login">login</Link>.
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
              I accept the <Link href="/terms">program terms</Link>.
            </span>
          </label>
          {error ? <p className="text-sm text-destructive-text">{error}</p> : null}
          <Button type="submit" loading={busy} disabled={!accepted}>
            Apply in 2 minutes
          </Button>
        </form>
      )}
    </main>
  )
}
