import { PolicyContactBlock, PolicyPageShell, PolicyLink } from "@/components/legal/policy-page-shell"

export function TermsPolicyPage() {
  return (
    <PolicyPageShell title="Terms of Service" lastUpdated="December 18, 2026">
      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">1. Acceptance of Terms</h2>
        <p className="text-web-body leading-relaxed mb-4">
          By accessing or using Easner’s website, <strong>Easner Personal Banking</strong> (via our mobile app), <strong>Easner Business Banking</strong> (via our web dashboard), or related services (collectively, the <strong>“Services”</strong>), you agree to these Terms of Service (<strong>“Terms”</strong>). If you do not agree, do not use the Services.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          If you use the Services on behalf of a business, you represent that you have authority to bind that entity. <strong>“You”</strong> includes that entity and its authorized users.
        </p>
        <p className="text-web-body leading-relaxed">
          Your use of the Services is also subject to our <PolicyLink href="/privacy">Privacy Policy</PolicyLink>, <PolicyLink href="/compliance">KYC/KYB and AML Policy</PolicyLink>, and <strong><PolicyLink href="/legal/partners">Partners and service providers</PolicyLink></strong> page (as updated from time to time), each incorporated by reference where applicable.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">2. Electronic Communications and E-Sign</h2>
        <p className="text-web-body leading-relaxed mb-4">
          You consent to receive account, transaction, security, and legal notices electronically – including by email, in-app messages, push notifications, and SMS where we use text messaging for service communications.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          You agree that electronic records, disclosures, and click-through or in-app acceptance (including acceptance of these Terms when you create an account or sign in) satisfy applicable electronic signature and electronic contract requirements where permitted by law.
        </p>
        <p className="text-web-body leading-relaxed">
          You are responsible for keeping your contact information current so we can reach you with required notices.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">3. About Easner</h2>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Easner Group, Inc.</strong> is a Delaware C-corporation that builds financial technology for global money movement.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          We offer:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li><strong>Easner Personal Banking</strong> – consumer banking and payments through our mobile app</li>
          <li><strong>Easner Business Banking</strong> – business banking, payouts, payroll, collections, and online payments through our web dashboard</li>
          <li><strong>Easner Checkout</strong> – payments on a business’s own website, with the business as merchant of record</li>
          <li><strong>Easner Connect</strong> – paying payees into their own Easner accounts</li>
          <li><strong>Banking API</strong> – accounts, verification, and payouts a platform embeds for its own customers</li>
          <li><strong>White-label</strong> – a branded payments product on Easner infrastructure</li>
          <li><strong>Affiliate Program</strong> – a commission for referring businesses to Easner, on the terms in Section 19</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          Depending on your verification status, location, product availability, and any signed agreement, the Services may include the products listed below. Banking API and White-label are enabled under a signed contract.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Products (availability depends on verification, jurisdiction, partner enablement, and, where stated, a signed contract):</strong>
        </p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li><strong>Global banking:</strong> USD and other core accounts (and additional currencies where supported), pay-in and pay-out, regional corridors where launched, and stablecoin flows where supported</li>
          <li><strong>More accounts:</strong> Additional currency accounts (for example EUR, GBP) where offered</li>
          <li><strong>Collections:</strong> Invoicing, payment Terminal, and QR Pay where supported</li>
          <li><strong>Payroll:</strong> Wage and contractor disbursements where supported</li>
          <li><strong>Online payments:</strong> Card payments on invoices, with settlement to your Easner balance when enabled</li>
          <li><strong>Easner Checkout:</strong> Hosted checkout, payment links, embed, subscriptions, and related tools for a business’s own customers</li>
          <li><strong>Easner Connect:</strong> Paying payees into their own Easner accounts</li>
          <li><strong>Banking API:</strong> Embedded accounts, verification, collections, and payouts for a platform’s own customers, under a signed contract</li>
          <li><strong>White-label:</strong> Cross-border payments under the client’s name, logo, and colour, on Easner infrastructure, under a signed contract</li>
          <li><strong>Express deposits:</strong> Add USD (or EUR, when that is the paying currency) from a card, Apple Pay, Google Pay, or ACH debit (US bank)</li>
          <li><strong>Membership plans:</strong> Ease and paid plans (for example Ease Plus, Ease Pro)</li>
          <li><strong>Cards:</strong> Personal or business cards <strong>when approved and launched</strong> (not generally available today)</li>
          <li><strong>Wallet and stablecoin:</strong> Deposit addresses and wallet-initiated sends where supported</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          Cross-border and local pay-in/pay-out corridors (for example mobile money or local bank rails in Africa, Latin America, Asia, and other regions) may be offered to eligible users with approved verification. Corridor availability depends on partners and destination – not a separate regional banking account product unless we expressly launch one.
        </p>
        <p className="text-web-body leading-relaxed">
          <strong>Important:</strong> Easner is a <strong>financial technology company, not a bank</strong>. Banking, money transmission, payment acceptance, verification, and card services made available through the Services are provided by <strong>licensed financial partners</strong> in their respective jurisdictions. Easner does not offer FDIC or equivalent deposit insurance and does not itself hold customer deposits. The regulated provider for a specific service is identified in hosted onboarding, funding instructions, transaction records, and our <strong><PolicyLink href="/legal/partners">Partners and service providers</PolicyLink></strong> page where applicable.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">4. The Services</h2>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Easner Personal Banking</h3>
        <p className="text-web-body leading-relaxed mb-4">
          For individuals, the Services may include account registration, identity verification, sending and receiving money, currency accounts and conversion, virtual account and stablecoin receive options, <strong>Express deposits</strong> in Add money, recipients, <strong>EASETAG</strong> transfers, mobile-money and local corridor flows where supported, payroll receiving where invited by an employer, transaction history, and security features such as multi-factor authentication and biometric unlock where supported. Intended for consumers <strong>18 or older</strong> in supported jurisdictions.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          Card products shown in the app may be labeled coming soon and are <strong>not</strong> available until we launch cards with a licensed partner.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Easner Business Banking</h3>
        <p className="text-web-body leading-relaxed mb-4">
          For businesses, the Services may include organization onboarding, team access controls, multi-currency accounts, fund-balance and payouts (including cross-border corridors where supported), <strong>Express deposits</strong> in Add money, <strong>payroll</strong> (people, runs, and disbursements), <strong>collections</strong> (invoicing, payment Terminal, and QR Pay where supported), <strong>online payments</strong> (card acceptance on invoices where supported), customer directory, wallet and stablecoin sends where supported, and reporting. The account owner is responsible for authorized users’ actions. Only an account owner can set up Express deposits on a business.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Licensed partner services</h3>
        <p className="text-web-body leading-relaxed mb-4">
          Identity verification, virtual accounts, fiat pay-in and pay-out, money transmission, card acceptance, sanctions screening, and related compliance processing are delivered by <strong>licensed partners</strong>. Easner provides the technology interface and program management.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          When you use partner-provided services, you must accept <strong>partner terms and privacy notices</strong> presented in the hosted onboarding or payment flow. Those terms govern the regulated services the partner provides and are incorporated by reference to the extent they apply to your use through Easner. Current partners are listed on <strong><PolicyLink href="/legal/partners">Partners and service providers</PolicyLink></strong>.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Membership and billing</h3>
        <p className="text-web-body leading-relaxed mb-4">
          Easner offers optional <strong>membership plans</strong> (for example Ease, Ease Plus, Ease Pro) for Personal and Business audiences. Paid plans bill through <strong>Easner Checkout</strong> on a recurring basis unless stated otherwise at purchase.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          Plan prices, billing period, trials, promotional offers, and included benefits (such as reduced Easner fees per transfer or included free payouts or withdrawals) are shown before you confirm purchase and in the customer portal. Benefits apply as described at purchase; <strong>money movement is not blocked</strong> solely for being on a free plan unless we state otherwise for a non-monetary feature limit.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          You authorize us and our payment processor to charge your payment method on file for plan fees and applicable taxes. You may cancel or change plans through the flows we provide (including the Easner customer portal where supported). Cancellation stops future plan charges; it does not by itself close your banking account or reverse past charges except where required by law.
        </p>
        <ExpressDepositsTerms />
        <CheckoutTerms />
        <ConnectTerms />
        <BankingApiTerms />
        <WhiteLabelTerms />
        <h3 className="text-lg font-semibold text-web-ink mb-2">Online payments (Business)</h3>
        <p className="text-web-body leading-relaxed mb-4">
          Where supported, Easner Business Banking may let you accept <strong>card payments on invoices</strong>. Funds are processed by licensed partners and, when settlement succeeds, credited toward your eligible Easner balance. For <strong>new accounts</strong>, those funds may take <strong>up to 7 days</strong> to be credited for use, including payouts to an external US bank account. After that, funds are credited on ordinary settlement timing. Fees, risk reviews, and partner rules may still delay or withhold settlement.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          By enabling online payments you represent that:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li>You will only charge for legitimate goods or services you are authorized to sell</li>
          <li>You will comply with card-network rules, partner prohibited and restricted business lists, and applicable consumer and tax law</li>
          <li>You are responsible for refunds, disputes, and <strong>chargebacks</strong> related to your invoice payments, including any amounts a partner or Easner debits or reserves from your balances</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          Easner may suspend online payments, withhold settlement, or require additional information if a partner, a card network, or our compliance program flags risk.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Payroll (Business and invited employees)</h3>
        <p className="text-web-body leading-relaxed mb-4">
          Where supported, businesses may run payroll and disburse wages or contractor payments to eligible recipients (including employees invited to receive via Easner Personal Banking). You are solely responsible for employment classification, wage-and-hour compliance, tax withholding and reporting, and accurate payroll instructions. Easner does not act as your employer of record or tax advisor.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Digital asset and wallet services</h3>
        <p className="text-web-body leading-relaxed mb-4">
          Where supported, wallet and stablecoin features may be supported through licensed infrastructure partners. This can include stablecoin deposit addresses (for example USDC or EURC on supported networks), wallet-initiated sends through approved corridors (primarily on <strong>Easner Business Banking</strong>), Terminal and QR Pay collections denominated in supported assets, and balance visibility tied to partner-managed infrastructure.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          Digital asset balances are <strong>not bank deposits</strong> and are not FDIC insured. Blockchain transactions may be public and irreversible. You are responsible for correct addresses, memos, and recipient details.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Self-custody wallets and flow of funds</h3>
        <p className="text-web-body leading-relaxed mb-4">
          For wallet features, <strong>Easner does not sit in the flow of funds</strong> as a custodian or signing party. Specifically:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li>We do not sign or co-sign user transactions.</li>
          <li>We do not hold, custody, or export users’ private keys or seed phrases.</li>
          <li>Wallet keys and signing are managed within licensed partner infrastructure, not by Easner.</li>
          <li>Easner controls access to our product (that is, who can initiate actions through our UI/API), but we are <strong>not a custodian</strong> and <strong>not a signing party</strong> on any transaction.</li>
          <li>Any “block” on our side is only <strong>product access control</strong> (for example verification, security, or compliance gating in the app). It is not the ability to alter, cancel, or reverse a transaction once it has been signed and submitted.</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          Fiat money-transmission, virtual-account, and partner payout rails remain separate from this self-custody wallet model and are provided by <strong>licensed partners</strong> under their terms.
        </p>
        <h3 className="text-lg font-semibold text-web-ink mb-2">Cards</h3>
        <p className="text-web-body leading-relaxed">
          When cards are offered, they will be issued or facilitated by a <strong>licensed card program partner</strong> under a separate cardholder or program agreement, subject to partner underwriting and jurisdiction. Until launch, any cards screens in the Services are informational only.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">5. Eligibility</h2>
        <p className="text-web-body leading-relaxed mb-4">
          To use the Services you must:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li>Be at least <strong>18 years old</strong></li>
          <li>Reside in or operate from a <strong>supported jurisdiction</strong> as described in our KYC/KYB and AML Policy</li>
          <li>Not be in a <strong>prohibited or controlled</strong> jurisdiction, comprehensively sanctioned territory, or any location where use of the Services is unlawful</li>
          <li>Provide accurate registration information and complete required <strong>KYC</strong> or <strong>KYB</strong></li>
          <li>Keep your credentials and devices secure</li>
        </ul>
        <p className="text-web-body leading-relaxed">
          We may refuse, suspend, or close accounts that do not meet eligibility or compliance standards. Sanctions screening applies to all users regardless of country. Currency, corridor, and product availability depend on partners and your verification status.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">6. Your Responsibilities</h2>
        <p className="text-web-body leading-relaxed mb-4">
          You agree to:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li>Provide accurate, complete, and current information</li>
          <li>Use the Services lawfully and in line with AML, sanctions, tax, employment, and consumer-protection obligations</li>
          <li>Protect passwords, PINs, and authentication factors</li>
          <li>Notify us promptly of unauthorized access or suspected fraud</li>
          <li>Ensure payouts, invoices, payroll, online payments, and collections reflect legitimate activity</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Business users</strong> must maintain accurate ownership and signatory information, control team access, and use collections, payroll, and online-payment features in compliance with applicable law (including card-network and partner rules where supported).
        </p>
        <p className="text-web-body leading-relaxed">
          We share information with partners and service providers only as needed to deliver the Services. We do not sell your personal information.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">7. Fees and Exchange Rates</h2>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Fees, charges, and exchange rates may apply</strong> depending on product, corridor, currency pair, payment method, membership plan, and partner costs (including payment-processor fees for card acceptance and partner corridor fees). <strong>Membership subscription fees</strong> are shown at plan purchase. Transfer and conversion fees are <strong>listed on the pricing page</strong> unless otherwise required by law.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          We do not add a margin to exchange rates. Third-party fees (bank charges, network fees, card scheme fees, on-chain gas) may also apply.
        </p>
        <p className="text-web-body leading-relaxed">
          Self-serve fees are published on the <PolicyLink href="/pricing">pricing page</PolicyLink>. Ease Gold, White-label, and API fees, and any notice periods for those fees, are in the signed contract.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">8. Payments, Settlement, and Reversals</h2>
        <p className="text-web-body leading-relaxed mb-4">
          Once you confirm a transaction, it may be <strong>final and irreversible</strong> after processing – especially on blockchain networks and certain partner settlement rails.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Refunds and reversals</strong> are provided only where required by law, partner rules, card-network rules, or Easner policy. They are not guaranteed.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Chargebacks and payment disputes</strong> initiated with a cardholder’s bank or a payment provider regarding Checkout payments, invoice payments, funded payments, or collections may result in account holds, dispute fees, debits from your Easner balances, reserves, suspension, or closure.
        </p>
        <p className="text-web-body leading-relaxed">
          Partner and network processing times shown in the Services are estimates, not guarantees.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">9. Compliance, Limits, and Holds</h2>
        <p className="text-web-body leading-relaxed mb-4">
          Transaction limits, feature access, and corridor availability depend on verification level, enabled products, destination, partner rules, membership plan entitlements (where applicable), and your risk profile. We and our partners may delay, hold, decline, or request additional information to meet KYC, KYB, AML, sanctions, and card-acceptance obligations. See our <PolicyLink href="/compliance">KYC/KYB and AML Policy</PolicyLink>.
        </p>
        <p className="text-web-body leading-relaxed">
          We or our partners may request <strong>source of funds, purpose of payment, or supporting documentation</strong> for high-value or higher-risk transactions before releasing funds.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">10. Availability</h2>
        <p className="text-web-body leading-relaxed">
          Services vary by jurisdiction and depend on partner capabilities, maintenance, and network conditions. Processing times are estimates, not guarantees. Preview, coming-soon, or beta features may change or be withdrawn without becoming a contractual commitment to launch.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">11. Privacy</h2>
        <p className="text-web-body leading-relaxed">
          Our <PolicyLink href="/privacy">Privacy Policy</PolicyLink> describes how we collect, use, and protect personal information. By using the Services, you consent to those practices and to processing required by partners for compliance and payment acceptance.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">12. Prohibited Use</h2>
        <p className="text-web-body leading-relaxed mb-4">
          You may not use the Services to violate law, evade sanctions, launder money, finance terrorism, commit fraud, structure transactions to avoid monitoring, act as an unauthorized money transmitter, submit false information, abuse the platform, process prohibited card transactions, or engage in restricted merchant activity.
        </p>
        <p className="text-web-body leading-relaxed">
          We may report suspicious activity as required by law and may not notify you when doing so.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">13. Disclaimers</h2>
        <p className="text-web-body leading-relaxed mb-4">
          THE SERVICES ARE PROVIDED <strong>“AS IS”</strong> AND <strong>“AS AVAILABLE”</strong> TO THE MAXIMUM EXTENT PERMITTED BY LAW.
        </p>
        <p className="text-web-body leading-relaxed">
          Easner is not a bank, exchange, employer of record, payment facilitator for unapproved activity, or asset custodian beyond what our infrastructure partners provide under their terms. Regulated financial products are provided by licensed partners. Easner does not provide investment, tax, employment, or legal advice. Information in the Services is general in nature only.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">14. Limitation of Liability</h2>
        <p className="text-web-body leading-relaxed mb-4">
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, EASNER AND ITS AFFILIATES SHALL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR LOST PROFITS, DATA, USE, OR GOODWILL, ARISING FROM YOUR USE OF THE SERVICES.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          EASNER’S TOTAL LIABILITY FOR ANY CLAIM SHALL NOT EXCEED THE GREATER OF (A) FEES YOU PAID TO EASNER FOR THE RELEVANT SERVICE IN THE TWELVE (12) MONTHS BEFORE THE EVENT, OR (B) ONE HUNDRED U.S. DOLLARS (US $100), EXCEPT WHERE LIABILITY CANNOT BE LIMITED BY LAW.
        </p>
        <p className="text-web-body leading-relaxed">
          REGULATED SERVICES ARE PERFORMED BY THIRD-PARTY PARTNERS. EASNER IS NOT LIABLE FOR PARTNERS’ ACTS OR OMISSIONS EXCEPT AS REQUIRED BY LAW.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">15. Termination</h2>
        <p className="text-web-body leading-relaxed">
          We may suspend or terminate access if you breach these Terms, pose a compliance or security risk, or if required by law or a partner. You may stop using the Services at any time. Surviving provisions include fees owed, chargeback and settlement obligations, dispute terms, and record retention obligations.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">16. Changes</h2>
        <p className="text-web-body leading-relaxed">
          We may modify these Terms. Material changes will receive at least <strong>30 days’ notice</strong> before taking effect. Continued use after the effective date constitutes acceptance.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">17. Governing Law and Disputes</h2>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Governing law:</strong> State of Delaware, USA, without regard to conflict-of-law rules, except where mandatory consumer protections in your country apply.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Informal resolution:</strong> Contact <PolicyLink href="mailto:legal@easner.com">legal@easner.com</PolicyLink> and allow <strong>60 days</strong> to resolve disputes in good faith before arbitration or court action.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Arbitration:</strong> Disputes not resolved informally shall be settled by <strong>binding arbitration</strong> administered by the <strong>AAA</strong> under Consumer Arbitration Rules (individual users of Easner Personal Banking) or Commercial Arbitration Rules (Easner Business Banking and commercial use). Seat: <strong>Wilmington, Delaware</strong>, or remote by agreement. The <strong>Federal Arbitration Act</strong> applies.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Class and jury waiver:</strong> Disputes proceed <strong>only on an individual basis</strong> to the extent permitted by law. You and Easner waive jury trial for covered disputes.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Opt-out:</strong> Within <strong>30 days</strong> of first accepting these Terms, send written notice to <PolicyLink href="mailto:legal@easner.com">legal@easner.com</PolicyLink> to opt out of arbitration.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Exceptions:</strong> Either party may use <strong>small claims court</strong> for qualifying claims or seek <strong>injunctive relief</strong> for unauthorized use or intellectual property abuse.
        </p>
        <p className="text-web-body leading-relaxed">
          <strong>Partner disputes:</strong> Claims arising solely from a partner’s regulated services (including money transmission, corridor payments, or card acceptance) may be subject to that partner’s dispute process in addition to or instead of this Section 17, as stated in the partner terms accepted in the flow.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">18. General Provisions</h2>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Entire agreement:</strong> These Terms, together with the incorporated <PolicyLink href="/privacy">Privacy Policy</PolicyLink>, <PolicyLink href="/compliance">KYC/KYB and AML Policy</PolicyLink>, and <strong><PolicyLink href="/legal/partners">Partners and service providers</PolicyLink></strong> page, constitute the entire agreement between you and Easner regarding the Services. Partner terms accepted in the flow govern your relationship with those partners for the regulated services they provide (including money transmission and card acceptance).
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Severability:</strong> If any provision is held invalid or unenforceable, the remaining provisions remain in effect.
        </p>
        <p className="text-web-body leading-relaxed mb-4">
          <strong>Assignment:</strong> You may not assign or transfer these Terms without our prior written consent. Easner may assign these Terms in connection with a merger, acquisition, corporate reorganization, or sale of assets.
        </p>
        <p className="text-web-body leading-relaxed">
          <strong>Force majeure:</strong> Easner is not liable for delays or failures caused by events beyond our reasonable control, including partner outages, banking hours, card-network outages, network or blockchain failures, acts of government, or regulatory action.
        </p>
      </section>

      <section id="affiliate-program" className="scroll-mt-24">
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">19. Affiliate Program</h2>
        <p className="text-web-body leading-relaxed mb-4">
          The <strong>Easner Affiliate Program</strong> is part of these Terms. You join by applying at the affiliate portal and accepting this section. Easner reviews every application. Approval, a code, and payouts can be withheld or ended as set out below.
        </p>
        <p className="text-web-body leading-relaxed mb-4">The program, in plain words:</p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li>20% of net revenue from each referred account for 12 months</li>
          <li>90-day tracking window from the last click on your link</li>
          <li>Earnings count once the referred account is verified and pays its first fee</li>
          <li>Paid monthly, 60 days after the month closes, from $20</li>
          <li>Free to join, no traffic minimum</li>
          <li>Introduced a company that wants white-label, API or Ease Gold? We pay a one-time finder&apos;s fee when it signs. Talk to us first.</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          Net revenue is what Easner earns from the referred account after partner costs, provider costs, refunds and chargebacks are taken out. It is never below zero for a month. The 12 months start in the month of the first fee. The rate on a referral is the rate in effect when that referral qualifies. One level only. You cannot refer yourself or a business you control.
        </p>
        <p className="text-web-body leading-relaxed mb-4">You agree that:</p>
        <ul className="list-disc pl-6 space-y-2 text-web-body mb-4">
          <li>You will tell people you earn a commission when you share your link. Every post with your link needs &quot;#ad&quot; or &quot;I earn a commission if you sign up&quot;.</li>
          <li>You will not run paid ads on the Easner name.</li>
          <li>You will not refer yourself or businesses you control.</li>
          <li>You will only describe Easner the way easner.com does, and you will not make claims about stablecoins or crypto.</li>
          <li>You will not give financial advice or fill in anyone&apos;s sign-up for them.</li>
        </ul>
        <p className="text-web-body leading-relaxed mb-4">
          Earnings are paid in US dollars into your own Easner account through Easner Connect. You sign a W-9, W-8BEN, or W-8BEN-E in the Easner app before the first payment. Amounts under $20 roll to the next month. Easner can claw back commission that was paid on revenue that is later refunded or reversed.
        </p>
        <p className="text-web-body leading-relaxed">
          Program terms apply, and Easner can change or end the program with notice.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-web-ink mb-4">20. Contact</h2>
        <PolicyContactBlock />
      </section>
    </PolicyPageShell>
  )
}

function ExpressDepositsTerms() {
  return (
    <>
      <h3 className="text-lg font-semibold text-web-ink mb-2">Express deposits</h3>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Express deposits</strong> is part of the Services covered by these Terms. Where supported, people and businesses can add USD (or EUR, when that is the paying currency) to their Easner balance from a <strong>card</strong>, <strong>Apple Pay</strong>, <strong>Google Pay</strong>, or <strong>ACH debit</strong> (US bank). It is available in Add money in the app and in Business, and as a hosted or embed checkout that a Platform merchant can send a customer through. Easner still runs that funnel.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        Express deposits is an instant-style way to add money. Your balance is credited <strong>when the payment clears</strong>. Card and wallet payments typically clear faster than ACH. We do not promise instant settlement for every method.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        The Express deposits processing fee is listed on the pricing page, as one fee line. Rates can change. Express deposits is not available in every region. Limits apply (for example a daily card cap, and EUR pay-in below €1,000). You may save at most two cards.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        Setup can require extra identity checks (details, ID, selfie, and sometimes a Social Security number). Card details go to the <strong>payment partner</strong>; Easner does not see them. You must accept these Terms and the payment partner’s terms and privacy notice in the product.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        Failed, pending, or reversed deposits follow the usual status language in the product. Chargebacks and ACH returns can reverse a credit.
      </p>
    </>
  )
}

function CheckoutTerms() {
  return (
    <>
      <h3 className="text-lg font-semibold text-web-ink mb-2">Easner Checkout</h3>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Easner Checkout</strong> is part of the Services covered by these Terms. Where supported, businesses may use it to accept payments from their customers via hosted checkout, payment links, embed, subscriptions, and related tools.         Payments settle to the business’s Easner account.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        For <strong>new accounts</strong>, funds from Checkout may take <strong>up to 7 days</strong> to be credited for use, including payouts to an external US bank account. After that, funds are credited on ordinary settlement timing. We or a partner may take longer where required for risk, compliance, or partner rules.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        The <strong>business</strong> using Checkout is the merchant of record. The customer’s statement shows that business’s name.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        Businesses must use Checkout only for lawful goods and services, honor refunds and disputes as required by law and card-network rules, and protect customer data they receive. People who pay through Checkout provide payment and contact information subject to the business’s terms (when set) and Easner’s <PolicyLink href="/privacy">Privacy Policy</PolicyLink>. Refunds, chargebacks, and reversals follow these Terms, card-network rules, and partner rules.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        When a customer disputes a card payment, the disputed amount may be held until the case is decided. The business pays the applicable <strong>dispute fees</strong>, including when ordinary payment processing fees are covered. Those fees are separate from the disputed amount. Amounts and whether a fee is returned if the business wins are as published for the account and may vary by country, card network, and pricing. A loss makes the deduction of the disputed amount final.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        Fees for Checkout are published on the <PolicyLink href="/pricing">pricing page</PolicyLink> for self-serve plans. Ease Gold, White-label, and API fees are agreed in a contract. Prices are in USD and exclude taxes.
      </p>
    </>
  )
}

function BankingApiTerms() {
  return (
    <>
      <h3 className="text-lg font-semibold text-web-ink mb-2">Banking API</h3>
      <p className="text-web-body leading-relaxed mb-4">
        Under a signed contract, the <strong>Banking API</strong> lets a platform verify its own customers, open accounts, collect, and send payouts from its product. It is not Connect and not White-label. API credentials and sandbox access are issued during commercial onboarding.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        These Terms apply to the platform’s Easner account and API use. Fees, limits, support, and any extra commercial terms are in the signed contract. If that contract conflicts with these Terms on a commercial point, the signed contract controls for that engagement. End users the platform onboards remain subject to verification, these Terms to the extent they use Easner, and licensed-partner terms.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        The platform is responsible for safeguarding API credentials, for authorized use of the API, and for the accuracy of instructions it sends. Easner may suspend API access for risk, compliance, or breach.
      </p>
    </>
  )
}

function WhiteLabelTerms() {
  return (
    <>
      <h3 className="text-lg font-semibold text-web-ink mb-2">White-label</h3>
      <p className="text-web-body leading-relaxed mb-4">
        Under a signed contract, <strong>White-label</strong> is a payments product that runs under the client’s name, logo, and colour on Easner infrastructure. Easner operates verification, screening, and the underlying rails. The client operates the brand. It is not Connect and not the Banking API.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        These Terms apply to the client’s Easner account and White-label program. Fees, branding, corridors, and any extra commercial terms are in the signed contract. If that contract conflicts with these Terms on a commercial point, the signed contract controls for that engagement. People who use the branded product remain subject to verification, these Terms to the extent they use Easner, and licensed-partner terms.
      </p>
    </>
  )
}

function ConnectTerms() {
  return (
    <>
      <h3 className="text-lg font-semibold text-web-ink mb-2">Easner Connect</h3>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Easner Connect</strong> is part of the Services covered by these Terms. You accept it when you accept these Terms at signup. There is no separate checkbox, gate, or extra screen when Connect is turned on. Where supported, businesses use Connect to pay payees into the payee’s own Easner account.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        Fees for Connect are published on the <PolicyLink href="/pricing">pricing page</PolicyLink> for self-serve plans. Ease Gold, White-label, and API fees are agreed in a contract. Prices are in USD and exclude taxes.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Plan limits.</strong> Use of Connect is subject to the day, month, and single-payment limits that apply to your plan, as shown in the product. Payments above a limit are rejected with a message that names the limit and the plan.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Payee verification.</strong> Every payee verifies their own Easner account before they can be paid or withdraw. A payee who has not verified may see a payment as waiting, and cannot withdraw until verification is complete.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Waiting and holds.</strong> A Connect payout does not fail because the business balance or a plan limit is short, or because a required tax form is missing. It waits and goes out when it can. The business may hold earnings until a date it sets. A payout may also be held for review, or where required for risk, compliance, or partner rules.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Refunds and reversals.</strong> If a Connect payment fails or is reversed, the Connect fee is refunded in the same transaction. Receiving into Easner is free for the payee.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Prohibited use.</strong> Connect may only be used for lawful goods, services, and earnings. You must not use it to evade monitoring, to pay unverified payees in breach of these Terms, or for any prohibited activity in Section 12.
      </p>
      <p className="text-web-body leading-relaxed mb-4">
        <strong>Payee information.</strong> When a payee is paid, they are told who is paying them, that verification is required before withdrawing, and that holds may apply.
      </p>
    </>
  )
}
