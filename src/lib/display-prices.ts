import { formatNaira } from "./format";
import { ROYALE_PLANNING_FX_NGN } from "./royale-collections";

// The house's existing planning reference, not a market FX quote.
// Cross rates are reference illustrations from the ECB 11 Dec 2026.
// No converted display amount is ever used to initialise a payment.
export const FX_REFERENCE_DATE = "11 Dec 2026";
export const BOOT_PRICE_KOBO = 1500 * ROYALE_PLANNING_FX_NGN * 100;
export const BOOT_PACKAGE_PRICE_KOBO = BOOT_PRICE_KOBO + 4000000;
export const LOCAL_CURRENCIES = {
  CNY: { name: "China · CNY", rate: 7.2284 / 1.082 },
  ZAR: { name: "South Africa · ZAR", rate: 18.9058 / 1.082 },
  GBP: { name: "United Kingdom · GBP", rate: 0.83505 / 1.082 },
  EUR: { name: "Europe · EUR", rate: 1 / 1.082 },
  CAD: { name: "Canada · CAD", rate: 1.5524 / 1.082 },
  AUD: { name: "Australia · AUD", rate: 1.6561 / 1.082 },
  INR: { name: "India · INR", rate: 100.004 / 1.082 },
  JPY: { name: "Japan · JPY", rate: 174.42 / 1.082 },
} as const;
export type DisplayCurrency = "dual" | keyof typeof LOCAL_CURRENCIES;
export function validCurrency(value: string | null): value is DisplayCurrency {
  return value === "dual" || (value != null && Object.prototype.hasOwnProperty.call(LOCAL_CURRENCIES, value));
}
export function currencyForLocale(locale: string): DisplayCurrency {
  const region = locale.split("-").at(-1)?.toUpperCase();
  const codes: Record<string, DisplayCurrency> = {
    CN: "CNY", ZA: "ZAR", GB: "GBP", CA: "CAD", AU: "AUD", IN: "INR", JP: "JPY",
    DE: "EUR", FR: "EUR", IT: "EUR", ES: "EUR", PT: "EUR", NL: "EUR", IE: "EUR",
    BE: "EUR", AT: "EUR", FI: "EUR", GR: "EUR",
  };
  return region ? codes[region] ?? "dual" : "dual";
}
const amount = (n: number) => new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2, minimumFractionDigits: 0,
}).format(n);
export function localEstimate(usd: number, currency: DisplayCurrency): string {
  return currency === "dual" ? "" : " ≈ " + currency + " " + amount(usd * LOCAL_CURRENCIES[currency].rate);
}
export function displayNgn(kobo: number, currency: DisplayCurrency = "dual"): string {
  const usd = kobo / (100 * ROYALE_PLANNING_FX_NGN);
  return formatNaira(kobo, kobo % 100 === 0 ? 0 : 2) + " / ≈ US$" + amount(usd) +
    (currency === "dual" ? "" : " /" + localEstimate(usd, currency));
}
export function displayUsd(usd: number, currency: DisplayCurrency = "dual"): string {
  return "US$" + amount(usd) + " / ≈ " + formatNaira(Math.round(usd * ROYALE_PLANNING_FX_NGN * 100)) +
    (currency === "dual" ? "" : " /" + localEstimate(usd, currency));
}
