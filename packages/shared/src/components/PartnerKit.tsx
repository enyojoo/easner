"use client"

import { useMemo, useState } from "react"
import {
  KIT_ABOUT,
  KIT_ABOUT_HEADING,
  KIT_DISCLOSURE,
  KIT_HEADLINES,
  KIT_INTRO,
  KIT_LINK_HINT,
  KIT_ONE_LINERS,
  KIT_PAGES,
  KIT_PLACEHOLDER_CODE,
  KIT_PLACEHOLDER_LINK,
  KIT_POSTS,
  KIT_WHITE_LABEL_NOTE,
  kitPageUrl,
  kitPagesTable,
  kitPlanRows,
  kitPlansTableMarkdown,
  rewriteKitText,
} from "../affiliate-kit"
import { defaultAffiliateLink, parseAffiliateCodeInput } from "../affiliate-code"

export type PartnerKitProps = {
  initialCode?: string
  onCopied?: (block: string) => void
}

async function copyText(value: string) {
  await navigator.clipboard.writeText(value)
}

function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CopyIconButton({ label, onCopy }: { label: string; onCopy: () => void }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      aria-label={done ? "Copied" : label}
      title={done ? "Copied" : label}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => {
        onCopy()
        setDone(true)
        window.setTimeout(() => setDone(false), 1600)
      }}
    >
      <CopyIcon copied={done} />
    </button>
  )
}

export function PartnerKit({ initialCode, onCopied }: PartnerKitProps) {
  const [input, setInput] = useState(initialCode ? defaultAffiliateLink(initialCode) : KIT_PLACEHOLDER_LINK)
  const code = parseAffiliateCodeInput(input) ?? (initialCode || KIT_PLACEHOLDER_CODE)
  const link = defaultAffiliateLink(code === KIT_PLACEHOLDER_CODE ? KIT_PLACEHOLDER_CODE : code)
  const valid = Boolean(parseAffiliateCodeInput(input) || initialCode)
  const plans = useMemo(() => kitPlanRows(), [])

  const copy = async (block: string, value: string) => {
    await copyText(value)
    onCopied?.(block)
  }

  return (
    <div className="grid gap-8">
      <p className="text-base leading-7 text-muted-foreground">{KIT_INTRO}</p>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="partner-kit-link">
          Your link
        </label>
        <div className="flex items-center gap-2">
          <input
            id="partner-kit-link"
            className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
          />
          <CopyIconButton label="Copy link" onCopy={() => void copy("link", link)} />
        </div>
        {!valid ? <p className="text-sm text-muted-foreground">Use a 3–32 character code of letters, digits and hyphens.</p> : null}
        <p className="text-sm text-muted-foreground">{KIT_LINK_HINT}</p>
      </div>

      <KitBlock title={KIT_ABOUT_HEADING} copyLabel="Copy" onCopy={() => void copy("about", rewriteKitText(KIT_ABOUT, link, code))}>
        <pre className="whitespace-pre-wrap rounded-[1.25rem] border border-border bg-muted/40 p-4 text-sm leading-6">{rewriteKitText(KIT_ABOUT, link, code)}</pre>
      </KitBlock>

      <KitBlock title="One-liners" copyLabel="Copy each" onCopy={() => void copy("one-liners", KIT_ONE_LINERS.join("\n"))}>
        <ul className="grid gap-2 text-sm">
          {KIT_ONE_LINERS.map((line) => (
            <li key={line} className="flex items-start justify-between gap-3 rounded-[1.25rem] border border-border px-4 py-3">
              <span>{line}</span>
              <CopyIconButton label="Copy this line" onCopy={() => void copy("one-liner", line)} />
            </li>
          ))}
        </ul>
      </KitBlock>

      <KitBlock title="Headline ideas for reviews and lists" copyLabel="Copy" onCopy={() => void copy("headlines", KIT_HEADLINES.join("\n"))}>
        <ul className="grid gap-2 text-sm">
          {KIT_HEADLINES.map((line) => (
            <li key={line} className="rounded-[1.25rem] border border-border px-4 py-3">
              {line}
            </li>
          ))}
        </ul>
      </KitBlock>

      <KitBlock title="Plans at a glance" copyLabel="Copy as a table" onCopy={() => void copy("plans", kitPlansTableMarkdown(plans))}>
        <div className="overflow-x-auto rounded-[1.25rem] border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Fee on transfers</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((row) => (
                <tr key={row.plan} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">{row.plan}</td>
                  <td className="px-4 py-3">{row.price}</td>
                  <td className="px-4 py-3">{row.transferFee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm">Full prices and other fees: https://www.easner.com/pricing</p>
      </KitBlock>

      <KitBlock title="Posts" copyLabel="Copy each" onCopy={() => void copy("posts", KIT_POSTS.map((post) => rewriteKitText(post.body, link, code)).join("\n\n"))}>
        <div className="grid gap-4">
          {KIT_POSTS.map((post) => (
            <div key={post.id} className="rounded-[1.25rem] border border-border p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <strong>{post.label}:</strong>
                <CopyIconButton label={`Copy ${post.label}`} onCopy={() => void copy(`post-${post.id}`, rewriteKitText(post.body, link, code))} />
              </div>
              <pre className="whitespace-pre-wrap text-sm leading-6">{rewriteKitText(post.body, link, code)}</pre>
            </div>
          ))}
        </div>
      </KitBlock>

      <KitBlock
        title="Pages worth pointing to"
        copyLabel="Copy all"
        onCopy={() => void copy("pages", kitPagesTable(code === KIT_PLACEHOLDER_CODE ? KIT_PLACEHOLDER_CODE : code))}
      >
        <div className="overflow-x-auto rounded-[1.25rem] border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 font-medium">Page</th>
                <th className="px-4 py-3 font-medium">Who it's for</th>
              </tr>
            </thead>
            <tbody>
              {KIT_PAGES.map((page) => {
                const href = kitPageUrl(page.path, code === KIT_PLACEHOLDER_CODE ? KIT_PLACEHOLDER_CODE : code)
                return (
                  <tr key={page.path} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="break-all">{href}</span>
                        <CopyIconButton label="Copy this page" onCopy={() => void copy("page", href)} />
                      </div>
                    </td>
                    <td className="px-4 py-3">{page.audience}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </KitBlock>

      <p className="text-sm">{KIT_DISCLOSURE}</p>
      <p className="text-sm">{KIT_WHITE_LABEL_NOTE}</p>
    </div>
  )
}

function KitBlock({
  title,
  copyLabel,
  onCopy,
  children,
}: {
  title: string
  copyLabel: string
  onCopy: () => void
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{title}</h3>
        <CopyIconButton label={copyLabel} onCopy={onCopy} />
      </div>
      {children}
    </section>
  )
}
