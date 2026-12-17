import { secretClient } from "@/lib/server/secret"
import { TERMS_V1 } from "@/lib/terms"

export const metadata = { title: "Program terms", robots: { index: true, follow: true } }

export default async function TermsPage() {
  const client = secretClient()
  let body = TERMS_V1
  if (client) {
    const { data: settings } = await client.schema("affiliate").from("settings").select("current_terms_id").eq("id", 1).maybeSingle()
    if (settings?.current_terms_id) {
      const { data: terms } = await client.schema("affiliate").from("terms_versions").select("version, body").eq("id", settings.current_terms_id).maybeSingle()
      if (terms?.body) body = terms.body
    }
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Easner Affiliate Program terms</h1>
      <pre className="mt-6 whitespace-pre-wrap text-sm leading-6">{body}</pre>
    </main>
  )
}
