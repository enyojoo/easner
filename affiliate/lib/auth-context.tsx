"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { affiliateDb, supabase } from "@/lib/supabase"
import { clearBrowserQueryClient } from "@/lib/query/query-client"
import { clearAllPortalBrowserState, probeStoredUserId, readCachedProfile, writeCachedProfile } from "@/lib/query/web-persist"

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
  /** True once the affiliate row is known (from this device's cache or the server): queries may run. */
  queriesEnabled: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

const AFFILIATE_COLUMNS =
  "id, email, name, country, status, code, payee_id, linked_account_id, tax_form_status, terms_version_id, rejection_reason"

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
    const { data: row, error } = await affiliateDb()
      .from("affiliates")
      .select(AFFILIATE_COLUMNS)
      .eq("auth_user_id", next.user.id)
      .maybeSingle()
    // A failed request keeps whatever the cache painted; only a settled "no row" means no access.
    if (error) {
      setAccess((current) => (current === "loading" ? "no-access" : current))
      return
    }
    if (!row) {
      setAffiliate(null)
      setAccess("no-access")
      return
    }
    writeCachedProfile(next.user.id, row)
    setAffiliate(row as AffiliateRow)
    setAccess("ready")
  }, [])

  useEffect(() => {
    // Cache first: paint the last known affiliate row for the stored user before the server answers.
    const storedUserId = probeStoredUserId()
    const cached = storedUserId ? readCachedProfile<AffiliateRow>(storedUserId) : null
    if (cached) {
      // Local storage is only readable after mount; the server render has no session.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAffiliate(cached)
      setAccess("ready")
    }
    void refresh()
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "TOKEN_REFRESHED") return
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
      queriesEnabled: access === "ready" && Boolean(affiliate),
      refresh,
      signOut: async () => {
        await supabase.auth.signOut()
        clearAllPortalBrowserState()
        clearBrowserQueryClient()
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
