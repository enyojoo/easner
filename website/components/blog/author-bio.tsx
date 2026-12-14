"use client"

import { useLayoutEffect, useRef, useState } from "react"

/** Two lines of the bio. Longer text gets a More control that opens the rest and can close again. */
export function AuthorBio({ text }: { text: string }) {
  const body = useRef<HTMLParagraphElement>(null)
  const [open, setOpen] = useState(false)
  const [overflows, setOverflows] = useState(false)

  useLayoutEffect(() => {
    const el = body.current
    if (!el || open) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, open])

  return (
    <div className="mt-2">
      <p ref={body} className={open ? "text-[15px] leading-6 text-web-body" : "line-clamp-2 text-[15px] leading-6 text-web-body"}>
        {text}
      </p>
      {overflows && (
        <button
          type="button"
          className="mt-1 text-sm font-semibold leading-5 text-web-link hover:underline"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? "Less" : "More"}
        </button>
      )}
    </div>
  )
}
