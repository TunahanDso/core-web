// Public traffic only; no IP, fingerprint, full URL, cookie or visitor ID is stored.
const SECTIONS = new Set(["hakkimizda","about","competitions","join","projects","research","teams","katil","kayitlar","projeler","teknolojiler","dergiler","takimlar","arastirma","yarismalar","envanter","is-birligi","iletisim","birimler","kurucular","arsiv","haberler","etkinlikler","duyurular","ortaklar","uyeler"]);
export function publicAnalyticsPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const parts = value.replace(/\/$/, "").split("/");
  if (parts[0] !== "" || !["tr","en"].includes(parts[1]) || parts.length > 4) return null;
  if (parts.length >= 3 && !SECTIONS.has(parts[2])) return null;
  if (parts.length === 4 && !/^[a-z0-9-]{1,80}$/.test(parts[3])) return null;
  return parts.join("/");
}
export function campaignTag(value: unknown): string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value) ? value.toLowerCase() : "";
}
export function trafficSource(value: unknown): string {
  const tag = campaignTag(value);
  return ["linkedin","google","bing","instagram","facebook","x","twitter","youtube","email","newsletter","direct","referral","other"].includes(tag) ? tag : "other";
}
export function sourceFromReferrer(referrer: string, origin: string): string {
  if (!referrer) return "direct";
  try {
    const ref = new URL(referrer);
    if (ref.origin === origin) return "direct";
    const h = ref.hostname.toLowerCase();
    const is = (domain: string) => h === domain || h.endsWith("." + domain);
    if (is("linkedin.com") || is("lnkd.in")) return "linkedin";
    if (is("google.com") || is("google.com.tr")) return "google";
    if (is("bing.com")) return "bing";
    if (is("instagram.com")) return "instagram";
    if (is("facebook.com")) return "facebook";
    if (is("x.com") || is("t.co") || is("twitter.com")) return "x";
    if (is("youtube.com") || is("youtu.be")) return "youtube";
    return "referral";
  } catch { return "direct"; }
}
export function probableBot(ua: string) {
  return !ua || /bot\b|crawler|spider|headless|curl\b|wget\b|python-requests|httpclient|scrapy|playwright|phantomjs|scanner|slurp|go-http-client|lighthouse/i.test(ua);
}
export const ANALYTICS_STORAGE_KEY = "core-public-attribution-v1";
export const SESSION_WINDOW_MS = 30 * 60 * 1000;
