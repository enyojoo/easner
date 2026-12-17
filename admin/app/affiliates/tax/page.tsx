"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { affiliateDb } from "@/lib/affiliate"

export default function TaxExportPage() {
  const [year, setYear] = useState(String(new Date().getUTCFullYear()))

  const download = async () => {
    const db = affiliateDb()
    const { data: affiliates } = await db.from("affiliates").select("id, name, email, country, tax_form_type, tax_form_last4")
    const { data: payouts } = await db.from("payouts").select("affiliate_id, amount_cents, status, created_at").eq("status", "completed")
    const us = (affiliates ?? []).filter((row) => row.country.toUpperCase() === "US" || row.country.toUpperCase() === "USA")
    const lines = ["affiliate_id,name,email,tax_form_type,tax_form_last4,total_paid_cents"]
    for (const affiliate of us) {
      const total = (payouts ?? [])
        .filter((row) => row.affiliate_id === affiliate.id && String(row.created_at).startsWith(year))
        .reduce((sum, row) => sum + row.amount_cents, 0)
      lines.push([affiliate.id, csv(affiliate.name), csv(affiliate.email), affiliate.tax_form_type ?? "", affiliate.tax_form_last4 ?? "", String(total)].join(","))
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `affiliate-1099-${year}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <PageHeader title="Tax export" description="Yearly CSV of totals paid per US affiliate for 1099-NEC. Full TINs are never stored." />
      <div className="mt-6 flex gap-2">
        <input className="rounded-md border border-input px-3 py-2 text-sm" value={year} onChange={(e) => setYear(e.target.value)} />
        <Button onClick={() => void download()}>Download CSV</Button>
      </div>
    </div>
  )
}

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`
}
