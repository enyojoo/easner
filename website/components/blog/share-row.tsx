"use client"

import { Check, Link2, Share2 } from "lucide-react"
import { useEffect, useState } from "react"
import { capturePostShared, type BlogShareNetwork } from "@/lib/marketing/analytics"
import { cn } from "@/lib/utils"
import { LinkedInIcon, WhatsAppIcon, XIcon } from "./social-icons"

/** Every share link carries `utm_source=<network>&utm_medium=share` so visits from shares can be counted. The canonical never does. */
export function shareUrl(url: string, network: BlogShareNetwork): string {
  const u = new URL(url)
  u.searchParams.set("utm_source", network)
  u.searchParams.set("utm_medium", "share")
  return u.toString()
}

/**
 * WebPostFeedback share row: Copy link, X, LinkedIn, WhatsApp, plus the native share sheet on phones.
 * `rail` is the vertical stack beside the article on wide screens.
 */
export function ShareRow({ url, title, slug, variant = "row" }: { url: string; title: string; slug: string; variant?: "row" | "rail" }) {
  const [copied, setCopied] = useState(false)
  const [canNativeShare, setCanNativeShare] = useState(false)
  // The share sheet exists only in the browser, so it is detected after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), [])

  const track = (network: BlogShareNetwork) => capturePostShared(slug, network)
  const copy = async () => {
    track("copy")
    try {
      await navigator.clipboard.writeText(shareUrl(url, "copy"))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked */
    }
  }
  const links = [
    { network: "x" as const, label: "X", Icon: XIcon, href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl(url, "x"))}` },
    { network: "linkedin" as const, label: "LinkedIn", Icon: LinkedInIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl(url, "linkedin"))}` },
    { network: "whatsapp" as const, label: "WhatsApp", Icon: WhatsAppIcon, href: `https://wa.me/?text=${encodeURIComponent(`${title} ${shareUrl(url, "whatsapp")}`)}` },
  ]

  const rail = variant === "rail"
  return (
    <div className={cn(rail ? "bp-share-rail" : "bp-share")} role="group" aria-label="Share">
      <span className={rail ? "text-xs font-medium tracking-[0.02em] text-web-meta" : "lab"}>Share</span>
      <button type="button" onClick={copy} className={cn("bp-sb", copied && "done")}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
        <span className="txt" aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
      {links.map((link) => (
        <a
          key={link.network}
          className="bp-sb"
          href={link.href}
          target="_blank"
          rel="noopener"
          onClick={() => track(link.network)}
        >
          <link.Icon width={16} height={16} />
          <span className="txt">{link.label}</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
      {canNativeShare && !rail && (
        <button
          type="button"
          className="bp-sb sm:hidden"
          onClick={async () => {
            track("native")
            try {
              await navigator.share({ title, url: shareUrl(url, "native") })
            } catch {
              /* dismissed */
            }
          }}
        >
          <Share2 size={16} aria-hidden="true" />
          <span className="txt">Share</span>
        </button>
      )}
    </div>
  )
}
