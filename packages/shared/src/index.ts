export { BRAND } from "./constants/brand"
export { cn } from "./utils/cn"
export { BrandLogo } from "./components/BrandLogo"
export type { BrandLogoProps } from "./components/BrandLogo"
export { resolveMobileAppStoreUrls } from "./mobile-app-store-urls"
export type { MobileAppStoreUrls } from "./mobile-app-store-urls"
export {
  GOLD_PUBLIC,
  PREVIOUS_PUBLIC_SELF_SERVE_PLANS,
  PUBLIC_FEE_SCHEDULE,
  PUBLIC_FEE_SCHEDULE_VERSION,
  SELF_SERVE_PLAN_ORDER,
  SELF_SERVE_PLANS,
  annualSaveCents,
  computeFee,
  displayedSelfServePlans,
  formatMonthlyPlanPrice,
  formatRate,
  formatRatePlusFixed,
  formatRatePlusFixedCap,
  formatUsdFromCents,
  formatUsdTrimZeros,
  roundHalfUp,
} from "./fees"
export type { FeeComponent, SelfServePlanFees, SelfServePlanId } from "./fees"
export { formatUsdCents, parseUsdToCents } from "./money"
export {
  AFFILIATE_CODE_PATTERN,
  AFFILIATE_SITE_ORIGIN,
  buildAffiliateUrl,
  defaultAffiliateLink,
  isAffiliateCode,
  normalizeAffiliateCode,
  parseAffiliateCodeInput,
} from "./affiliate-code"
export {
  KIT_ABOUT,
  KIT_DISCLOSURE,
  KIT_HEADLINES,
  KIT_INTRO,
  KIT_LINK_HINT,
  KIT_ONE_LINERS,
  KIT_PAGES,
  KIT_PLACEHOLDER_CODE,
  KIT_PLACEHOLDER_LINK,
  KIT_POSTS,
  KIT_PRICING_FOOTER,
  KIT_WHITE_LABEL_NOTE,
  allKitStrings,
  kitContainsForbiddenWords,
  kitPageUrl,
  kitPagesTable,
  kitPlanRows,
  kitPlansTableMarkdown,
  rewriteKitText,
} from "./affiliate-kit"
export type { KitPlanRow } from "./affiliate-kit"
export { AI_DOMAINS, CHANNEL_CASES, classifyChannel, isAiDomain } from "./classify-channel"
export type { AcquisitionChannel } from "./classify-channel"
export {
  ATTR_COOKIE,
  ATTR_MAX_AGE_SECONDS,
  applyTouch,
  cleanTouch,
  decodeAttrCookie,
  encodeAttrCookie,
  fitAttrCookie,
} from "./attr-cookie"
export type { AttrCookieValue, AttrTouch } from "./attr-cookie"
export {
  CONTENT_CODE,
  SHORT_CODE,
  UTM_CAMPAIGNS,
  UTM_MEDIUMS,
  UTM_SOURCES,
  defaultUtmsForChannel,
  destinationPathError,
  isShortCode,
  taggedPath,
  utmFieldError,
} from "./utm-convention"
export type { UtmFields } from "./utm-convention"
