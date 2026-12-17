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
      <p>{KIT_INTRO}</p>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="partner-kit-link">
          Your link
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="partner-kit-link"
            className="min-w-[16rem] flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
          />
          <button type="button" className="rounded-md border border-border px-3 py-2 text-sm" onClick={() => void copy("link", link)}>
            Copy link
          </button>
        </div>
        {!valid ? <p className="text-sm text-muted-foreground">Use a 3–32 character code of letters, digits and hyphens.</p> : null}
        <p className="text-sm text-muted-foreground">{KIT_LINK_HINT}</p>
      </div>

      <KitBlock title={KIT_ABOUT_HEADING} copyLabel="Copy" onCopy={() => void copy("about", rewriteKitText(KIT_ABOUT, link, code))}>
        <pre className="whitespace-pre-wrap text-sm">{rewriteKitText(KIT_ABOUT, link, code)}</pre>
      </KitBlock>

      <KitBlock title="One-liners" copyLabel="Copy each" onCopy={() => void copy("one-liners", KIT_ONE_LINERS.join("\n"))}>
        <ul className="grid gap-2 text-sm">
          {KIT_ONE_LINERS.map((line) => (
            <li key={line} className="flex items-start justify-between gap-3">
              <span>{line}</span>
              <button type="button" className="shrink-0 text-sm underline" onClick={() => void copy("one-liner", line)}>
                Copy
              </button>
            </li>
          ))}
        </ul>
      </KitBlock>

      <KitBlock title="Headline ideas for reviews and lists" copyLabel="Copy" onCopy={() => void copy("headlines", KIT_HEADLINES.join("\n"))}>
        <ul className="grid gap-1 text-sm">
          {KIT_HEADLINES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </KitBlock>

      <KitBlock title="Plans at a glance" copyLabel="Copy as a table" onCopy={() => void copy("plans", kitPlansTableMarkdown(plans))}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="py-1">Plan</th>
              <th className="py-1">Price</th>
              <th className="py-1">Fee on transfers</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((row) => (
              <tr key={row.plan}>
                <td className="py-1">{row.plan}</td>
                <td className="py-1">{row.price}</td>
                <td className="py-1">{row.transferFee}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm">Full prices and other fees: https://www.easner.com/pricing</p>
      </KitBlock>

      <KitBlock title="Posts" copyLabel="Copy each" onCopy={() => void copy("posts", KIT_POSTS.map((post) => rewriteKitText(post.body, link, code)).join("\n\n"))}>
        <div className="grid gap-4">
          {KIT_POSTS.map((post) => (
            <div key={post.id}>
              <div className="mb-1 flex items-center justify-between">
                <strong>{post.label}:</strong>
                <button type="button" className="text-sm underline" onClick={() => void copy(`post-${post.id}`, rewriteKitText(post.body, link, code))}>
                  Copy
                </button>
              </div>
              <pre className="whitespace-pre-wrap text-sm">{rewriteKitText(post.body, link, code)}</pre>
            </div>
          ))}
        </div>
      </KitBlock>

      <KitBlock
        title="Pages worth pointing to"
        copyLabel="Copy all"
        onCopy={() => void copy("pages", kitPagesTable(code === KIT_PLACEHOLDER_CODE ? KIT_PLACEHOLDER_CODE : code))}
      >
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="py-1">Page</th>
              <th className="py-1">Who it's for</th>
            </tr>
          </thead>
          <tbody>
            {KIT_PAGES.map((page) => {
              const href = kitPageUrl(page.path, code === KIT_PLACEHOLDER_CODE ? KIT_PLACEHOLDER_CODE : code)
              return (
                <tr key={page.path}>
                  <td className="py-1">
                    {href}{" "}
                    <button type="button" className="underline" onClick={() => void copy("page", href)}>
                      Copy
                    </button>
                  </td>
                  <td className="py-1">{page.audience}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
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
        <button type="button" className="rounded-md border border-border px-3 py-1.5 text-sm" onClick={onCopy}>
          {copyLabel}
        </button>
      </div>
      {children}
    </section>
  )
}
