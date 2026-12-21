import {
  defaultUtmsForChannel,
  destinationPathError,
  isShortCode,
  taggedPath,
  utmFieldError,
  type UtmFields,
} from "@easner/shared/utm-convention"

export const SITE_ORIGIN = "https://www.easner.com"

export type ShortLinkDraft = {
  code: string
  channel: string
  destination_path: string
  utm_source: string
  utm_medium: string
  utm_campaign: string
  utm_content: string
}

export function shortLinkError(draft: ShortLinkDraft): string | null {
  const code = draft.code.trim().toLowerCase()
  if (!isShortCode(code)) return "Code must be lowercase letters, digits and hyphens, 1 to 40 characters."
  const channel = draft.channel.trim().toLowerCase()
  if (channel && !isShortCode(channel)) return "Channel must be lowercase letters, digits and hyphens, 1 to 40 characters."
  const pathError = destinationPathError(draft.destination_path)
  if (pathError) return pathError
  if (channel) {
    const utmError = utmFieldError({
      utm_source: draft.utm_source,
      utm_medium: draft.utm_medium,
      utm_campaign: draft.utm_campaign,
      utm_content: draft.utm_content,
    })
    if (utmError) return utmError
  }
  return null
}

export function prefillManualUtms(channel: string, code: string): UtmFields {
  return defaultUtmsForChannel(channel, code)
}

export function shortPath(code: string, channel?: string | null): string {
  return channel ? `/go/${code}/${channel}` : `/go/${code}`
}

export function shortUrl(code: string, channel?: string | null): string {
  return `${SITE_ORIGIN}${shortPath(code, channel)}`
}

export function longUrl(path: string, utms: Partial<UtmFields> | null): string {
  return `${SITE_ORIGIN}${taggedPath(path, utms)}`
}

export type CsvPreviewRow = ShortLinkDraft & { line: number; error: string | null }

const CSV_HEADER = ["code", "channel", "path", "source", "medium", "campaign", "content"]

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let current = ""
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"'
        i++
      } else quoted = !quoted
    } else if (ch === "," && !quoted) {
      out.push(current)
      current = ""
    } else current += ch
  }
  out.push(current)
  return out.map((value) => value.trim())
}

export function previewShortLinkCsv(text: string): { rows: CsvPreviewRow[]; error: string | null } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim())
  if (!lines.length) return { rows: [], error: "The file is empty." }
  const header = splitCsvLine(lines[0]).map((value) => value.toLowerCase())
  if (CSV_HEADER.some((name, i) => header[i] !== name)) {
    return { rows: [], error: "CSV columns must be code, channel, path, source, medium, campaign, content." }
  }
  const rows = lines.slice(1).map((line, index) => {
    const cols = splitCsvLine(line)
    const draft: ShortLinkDraft = {
      code: (cols[0] ?? "").toLowerCase(),
      channel: (cols[1] ?? "").toLowerCase(),
      destination_path: cols[2] ?? "",
      utm_source: (cols[3] ?? "").toLowerCase(),
      utm_medium: (cols[4] ?? "").toLowerCase(),
      utm_campaign: (cols[5] ?? "").toLowerCase(),
      utm_content: (cols[6] ?? "").toLowerCase(),
    }
    return { ...draft, line: index + 2, error: shortLinkError(draft) }
  })
  return { rows, error: null }
}
