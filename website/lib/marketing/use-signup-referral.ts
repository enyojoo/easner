"use client"

import { useEffect, useState } from "react"
import { signupReferralCode } from "./affiliate-capture"

/** Session ref is browser-only. Start null so the server HTML matches the first client render. */
export function useSignupReferralCode(): string | null {
  const [code, setCode] = useState<string | null>(null)
  useEffect(() => {
    setCode(signupReferralCode())
  }, [])
  return code
}
