"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { affiliateDb, supabase } from "@/lib/supabase"

export type AffiliateRow = {
  id: string
  email: string
  name: string
  country: string
  status: "pending" | "approved" | "rejected" | "suspended" | "closed"
  code: string | null
  payee_id: string | null
  linked_account_id: string | null
  tax_form_status: string
  terms_version_id: string
  rejection_reason: string | null
}

type Access = "loading" | "signed-out" | "no-access" | "ready"

type AuthValue = {
  access: Access
  user: User | null
  session: Session | null
  affiliate: AffiliateRow | null
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [access, setAccess] = useState<Access>("loading")
  const [session, setSession] = useState<Session | null>(null)
  const [affiliate, setAffiliate] = useState<AffiliateRow | null>(null)

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession()
    const next = data.session
    setSession(next)
    if (!next?.user) {
      setAffiliate(null)
      setAccess("signed-out")
      return
    }
    await supabase.rpc("link_auth_user")
    const { data: row } = await affiliateDb()
      .from("affiliates")
      .select("id, email, name, country, status, code, payee_id, linked_account_id, tax_form_status, terms_version_id, rejection_reason")
      .eq("auth_user_id", next.user.id)
      .maybeSingle()
    if (!row) {
      setAffiliate(null)
      setAccess("no-access")
      return
    }
    setAffiliate(row as AffiliateRow)
    setAccess("ready")
  }, [])

  useEffect(() => {
    void refresh()
    const { data } = supabase.auth.onAuthStateChange(() => {
      void refresh()
    })
    return () => data.subscription.unsubscribe()
  }, [refresh])

  const value = useMemo<AuthValue>(
    () => ({
      access,
      user: session?.user ?? null,
      session,
      affiliate,
      refresh,
      signOut: async () => {
        await supabase.auth.signOut()
        setAffiliate(null)
        setAccess("signed-out")
      },
    }),
    [access, session, affiliate, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used within AuthProvider")
  return value
}
