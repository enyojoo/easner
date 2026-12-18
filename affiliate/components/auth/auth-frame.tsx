import { BrandLogo } from "@easner/shared"

/** The signed-out frame used by Website Admin: logo, then one card, on the ivory canvas. */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-6 py-12">
      <BrandLogo size="lg" className="h-8 w-auto" />
      {children}
    </main>
  )
}
