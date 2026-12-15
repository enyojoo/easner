import founderChristianPhoto from "@/assets/founder-christian.png"
import founderEnyoPhoto from "@/assets/founder-enyo.png"
import founderRajivPhoto from "@/assets/founder-rajiv.png"
import founderGracePhoto from "@/assets/founder-grace.png"
import { CONTACT_PATH } from "../constants"
import type { AnswerDefinition, CardItem, CtaBandContent, Founder } from "../types"

export const aboutMetadata = {
  title: "About Easner | Our Founders & Mission",
  description:
    "Meet the founders behind Easner and the mission to make global money work locally, through multi-currency accounts, payments, and stablecoin rails.",
  keywords: [
    "Easner founders",
    "Easner company",
    "stablecoin payment infrastructure",
    "global cross-border payments",
    "international business banking",
    "fintech cross-border infrastructure",
  ],
}

export const aboutDefinition: AnswerDefinition = {
  term: "Easner Group, Inc.",
  question: "Who founded Easner?",
  answer:
    "Enyo Sam founded Easner in 2025 from Europe. Christian Levan joined as co-founder in 2026. Easner Group, Inc. is a Delaware C-corporation with its corporate operational address in San Francisco.",
  facts: [
    {
      term: "Founded",
      definition: "Enyo Sam founded Easner in 2025 from Europe.",
    },
    {
      term: "Company",
      definition:
        "Easner Group, Inc. is a Delaware C-corporation. Its corporate operational address is 584 Castro St, Suite 4092, San Francisco, CA 94114.",
    },
    {
      term: "Founders",
      definition: "Enyo Sam is Founder & CTO. Christian Levan joined as Co-founder & CEO in 2026.",
    },
    {
      term: "Not a bank",
      definition:
        "Easner is a financial technology company. Banking, payment, verification, and card services are provided by licensed partners.",
    },
  ],
}

export const aboutHero = {
  headlineLines: ["Built for your money.", "Ready for your world."],
  subhead:
    "Easner is stablecoin-native banking and payment infrastructure. Businesses run their money and pay people abroad, apps and websites pay their users into their own Easner accounts, and individuals get paid in dollars and send money. Easner brings personal and business banking into one connected platform. We are building for everyday life in the US and a world where work, business, and personal connections reach far beyond one place.",
}

export const aboutMission = {
  headlineLines: ["Your finances, connected.", "Your possibilities, open."],
  paragraphs: [
    "Managing money should fit the way you live and work. Personal payments, business operations, and international connections should feel like parts of the same experience.",
    "Easner brings accounts, payments, and financial tools together through stablecoin-native infrastructure and licensed banking partners. Our ambition is simple: make everyday finances easier and give people and businesses room to grow.",
  ],
  emphasis: "Built for everyday life and global ambition.",
}

export const aboutInfrastructureHeadline = "Why stablecoin-native"
export const aboutInfrastructureSubhead = "Not a feature bolted on – the way Easner is built."

export const aboutInfrastructure: CardItem[] = [
  {
    title: "Built stablecoin-native from day one",
    description:
      "Easner's settlement layer runs on stablecoin rails from the ground up, not legacy banking rails with stablecoin added on top.",
  },
  {
    title: "Fewer hops, faster settlement",
    description:
      "A traditional wire passes through several correspondent banks, each adding a step. Stablecoin settlement shortens that path between Easner and its payout partners.",
  },
  {
    title: "Compliance built into every flow",
    description:
      "Stablecoin receive, send, and settlement run through the same KYC/KYB and AML screening as every other transaction on Easner – never a separate crypto pathway.",
  },
]

export const aboutPillarsHeadline = "One platform. Personal and business."

export const aboutPillars: CardItem[] = [
  {
    title: "Personal Banking",
    description:
      "Everyday money, payments, and multiple currencies together in the Easner app.",
    link: "/personal",
  },
  {
    title: "Business Banking",
    description:
      "Accounts, customer payments, and team finances together on Easner Business.",
    link: "/business",
  },
]

export const aboutFoundersHeadline = "Who's building this"

export const aboutFoundersSubhead =
  "Easner started in 2025 with a vision for more connected personal and business finances, built for people and companies with local roots and global ambitions."

export const aboutFounders: Founder[] = [
  {
    name: "Christian Levan",
    title: "Co-founder & CEO",
    tagline: "Connecting global and local financial rails.",
    bio: [
      "Christian joined Easner as Co-founder and CEO in 2026, building stablecoin-native banking and payment infrastructure that connects global and local financial rails – compliant onboarding, fiat and stablecoin conversion, cross-border payments, and local payout coverage. His focus is the last mile: turning stablecoin settlement into real local financial utility.",
      "Before Easner, he drove growth at venture-backed and private-market companies, with earlier grounding as a financial advisor at Morgan Stanley and Merrill Lynch. He also serves as an enlisted Reconnaissance Marine in the U.S. Marine Corps Reserve – bringing discipline, discretion, and outcomes-over-narrative to how Easner is built.",
    ],
    image: founderChristianPhoto,
    linkedin: "https://www.linkedin.com/in/christianlevan/",
  },
  {
    name: "Enyo Sam",
    title: "Founder & CTO",
    tagline: "Building secure financial infrastructure with stablecoins.",
    bio: [
      "Enyo is Founder and CTO of Easner, building stablecoin-native banking and payment infrastructure that connects global and local financial rails – technical architecture, stablecoin settlement, partner integrations, and secure cross-border coverage. His focus is making stablecoins practical: expanding access to global financial services without crypto complexity.",
      "Since founding Easner in 2025 from Europe, he has led product and technical vision, engineering leadership, security, and infrastructure for compliant, scalable payments – validating market demand through early real-world payment flows. His multidisciplinary background spans International Management, Mathematics, Artificial Intelligence, and Computer Science.",
    ],
    image: founderEnyoPhoto,
    linkedin: "https://www.linkedin.com/in/enyosam/",
    x: "https://x.com/enyosaam",
  },
  {
    name: "Rajiv Jadhav",
    title: "Chief Marketing Officer",
    tagline: "Turning financial access into a brand people trust.",
    bio: [
      "Rajiv joined Easner as Chief Marketing Officer, leading brand, growth, and partner marketing for Easner's personal and business banking products – positioning, messaging, and the partnerships that bring stablecoin-native banking to new markets. His focus is making a technical infrastructure story feel simple and trustworthy to everyday customers.",
      "Before Easner, he founded Rsquare Media, a strategic communications and reputation advisory firm serving executives, founders, and public figures, and has advised the United Nations on innovation and communications strategy – work recognized with a 2025 UN Innovation Award. That grounding in trust and narrative now shapes how Easner communicates with customers moving money across borders.",
    ],
    image: founderRajivPhoto,
    linkedin: "https://www.linkedin.com/in/rajivjadhav/",
  },
  {
    name: "Grace Atuluku",
    title: "Founding Executive Fellow",
    tagline: "Building the relationships that make revenue repeatable.",
    bio: [
      "Grace joined Easner as Founding Executive Fellow, focused on revenue, people, and culture as the company scales – turning early customer relationships into a repeatable sales motion and building the team and culture to support it. Her focus is the operational discipline that lets a growing fintech scale without losing the relationships that got it there.",
      "Before Easner, she spent five years in B2B sales and account management, most recently driving growth at BlooCloud Tek Consult by helping enterprise clients adopt Cloud ERP systems like Oracle NetSuite and Sage. That background in understanding client operations and building long-term stakeholder relationships now informs how Easner grows its own customer base and culture.",
    ],
    image: founderGracePhoto,
    linkedin: "https://www.linkedin.com/in/grace-atuluku-3a646a144/",
  },
]

export const aboutTrust = {
  headline: "Trust, by design",
  body: "Easner is a financial technology company, not a bank. Banking, payment, verification, and card services are provided by licensed partners. We built the software and compliance layer that makes global money work locally – accounts, payouts, and settlement in one place.",
  bullets: [
    "KYC/KYB onboarding built into the product",
    "AML and sanctions screening",
    "Partner-licensed banking and payment rails",
    "Jurisdiction and verification-based access",
  ],
  learnMoreHref: "/compliance",
  learnMoreLabel: "Learn more",
}

export const aboutCtaBand: CtaBandContent = {
  headline: "Ready to move money globally?",
  subhead: "Open an Easner account, or talk to us about partnerships.",
  ctas: [
    { label: "Open Account", href: "#", action: "open-account", analyticsLocation: "about_cta_band" },
    { label: "Contact", href: CONTACT_PATH, analyticsLocation: "about_cta_band_contact" },
  ],
}
