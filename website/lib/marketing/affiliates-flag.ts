/** Public /affiliates stays built, but nav, sitemap and llms omit it until founders switch this on. */
export function affiliatesPageEnabled(): boolean {
  const value = process.env.AFFILIATES_PAGE_ENABLED?.trim().toLowerCase()
  return value === "1" || value === "true"
}
