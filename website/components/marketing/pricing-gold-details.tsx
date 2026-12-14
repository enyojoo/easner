import { easeGoldIncludes, planFit } from "@/lib/marketing/content/pricing"

export function PricingGoldDetails() {
  return (
    <section
      aria-labelledby="gold-includes-heading"
      className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-10 sm:px-6 md:grid-cols-2 lg:px-8"
    >
      <div>
        <h2 id="gold-includes-heading" className="text-2xl font-semibold tracking-tight text-web-ink">
          What Ease Gold includes
        </h2>
        <ul className="mt-4 grid gap-3 text-sm leading-6 text-web-body">
          {easeGoldIncludes.map((item) => (
            <li key={item.label}>
              <span className="font-semibold text-web-ink">{item.label}:</span> {item.text}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-web-ink">Which plan fits?</h2>
        <ul className="mt-4 grid gap-3 text-sm leading-6 text-web-body">
          {planFit.map((item) => (
            <li key={item.label}>
              <span className="font-semibold text-web-ink">{item.label}:</span> {item.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
