import { AffiliatesNav } from "@/components/affiliates/affiliates-nav"

export default function AffiliatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <AffiliatesNav />
      {children}
    </div>
  )
}
