import { create } from "zustand";
import { useEffect } from "react";
import { currencyForLocale, displayNgn, displayUsd, LOCAL_CURRENCIES, validCurrency, type DisplayCurrency } from "@/lib/display-prices";

const storageKey = "dreamz-display-currency";
const useCurrency = create<{ currency: DisplayCurrency }>(() => ({ currency: "dual" }));
export function useDisplayPrices() {
  const currency = useCurrency((s) => s.currency);
  return { currency, ngn: (kobo: number) => displayNgn(kobo, currency), usd: (usd: number) => displayUsd(usd, currency) };
}
export function CurrencySelector() {
  const currency = useCurrency((s) => s.currency);
  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(storageKey); } catch { /* private browsing */ }
    useCurrency.setState({ currency: validCurrency(stored) ? stored : currencyForLocale(navigator.language) });
  }, []);
  return (
    <label className="inline-flex items-center gap-2 text-xs">
      <span className="sr-only">Display currency (estimates)</span>
      <select aria-label="Display currency (estimates)" value={currency}
        className="max-w-36 bg-ivory text-ink border border-ink/20 px-2 py-2 rounded-sm text-xs"
        onChange={(e) => {
          const value = e.target.value;
          if (!validCurrency(value)) return;
          useCurrency.setState({ currency: value });
          try { window.localStorage.setItem(storageKey, value); } catch { /* storage unavailable */ }
        }}>
        <option value="dual">NGN / USD</option>
        {Object.entries(LOCAL_CURRENCIES).map(([code, option]) => <option key={code} value={code}>{option.name}</option>)}
      </select>
    </label>
  );
}
