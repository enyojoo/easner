"use client"

import { useLayoutEffect, useRef, useState } from "react"

/** Two lines of the bio. Longer text ends with "… More" on the second line and can open again. */
export function AuthorBio({ text }: { text: string }) {
  const body = useRef<HTMLParagraphElement>(null)
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(text.length)

  useLayoutEffect(() => {
    const el = body.current
    if (!el || open) return
    const measure = () => {
      const width = el.clientWidth
      if (!width) return
      const probe = document.createElement("p")
      probe.className = "text-[15px] leading-6"
      probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:${width}px;`
      el.parentElement?.appendChild(probe)
      const max = parseFloat(getComputedStyle(probe).lineHeight) * 2 + 1
      const fits = (count: number) => {
        probe.replaceChildren()
        probe.append(document.createTextNode(`${text.slice(0, count).trimEnd()}… `))
        const more = document.createElement("span")
        more.style.fontWeight = "600"
        more.textContent = "More"
        probe.append(more)
        return probe.scrollHeight <= max
      }
      let next = text.length
      if (!fits(text.length)) {
        let lo = 0
        let hi = text.length
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2)
          if (fits(mid)) lo = mid
          else hi = mid - 1
        }
        const word = text.slice(0, lo).trimEnd()
        const space = word.lastIndexOf(" ")
        next = space > 0 ? space : lo
      }
      probe.remove()
      setCut((current) => (current === next ? current : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, open])

  const clipped = !open && cut < text.length

  return (
    <p ref={body} className="mt-2 text-[15px] leading-6 text-web-body">
      {clipped ? text.slice(0, cut).trimEnd() : text}
      {clipped && (
        <>
          …{" "}
          <button type="button" className="font-semibold text-web-link hover:underline" aria-expanded="false" onClick={() => setOpen(true)}>
            More
          </button>
        </>
      )}
      {open && cut < text.length && (
        <>
          {" "}
          <button type="button" className="font-semibold text-web-link hover:underline" aria-expanded="true" onClick={() => setOpen(false)}>
            Less
          </button>
        </>
      )}
    </p>
  )
}
