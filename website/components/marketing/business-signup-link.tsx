"use client"

import type { ComponentProps, MouseEvent, ReactNode } from "react"
import Link from "next/link"
import { captureCtaClicked } from "@/lib/marketing/analytics"
import { useSignupReferralCode } from "@/lib/marketing/use-signup-referral"
import { buildBusinessSignupUrl } from "@/lib/marketing/business-signup-url"
import { registerOutboundAttribution } from "@/lib/marketing/outbound-attribution"

interface BusinessSignupLinkProps extends Omit<ComponentProps<typeof Link>, "href"> {
  campaign: string
  ctaLabel?: string
  children: ReactNode
}

export function BusinessSignupLink({
  campaign,
  ctaLabel,
  children,
  onClick,
  ...props
}: BusinessSignupLinkProps) {
  const href = buildBusinessSignupUrl(campaign, useSignupReferralCode())

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    registerOutboundAttribution(campaign, "business")
    captureCtaClicked({
      cta_location: campaign,
      cta_label: ctaLabel ?? (typeof children === "string" ? children : undefined),
      destination: "business.easner.com/auth/signup",
      destination_type: "business_signup",
    })
    onClick?.(event)
  }

  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" onClick={handleClick} {...props}>
      {children}
    </Link>
  )
}
