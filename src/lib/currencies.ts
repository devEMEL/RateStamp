export interface CurrencyOption {
  code: string;
  name: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "NGN", name: "Nigerian Naira" },
  { code: "KES", name: "Kenyan Shilling" },
  { code: "GHS", name: "Ghanaian Cedi" },
  { code: "ZAR", name: "South African Rand" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "INR", name: "Indian Rupee" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "AED", name: "UAE Dirham" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "PHP", name: "Philippine Peso" },
  { code: "PLN", name: "Polish Zloty" },
  { code: "TRY", name: "Turkish Lira" },
  { code: "EGP", name: "Egyptian Pound" },
];

export const POPULAR_PAIRS: Array<{ base: string; quote: string; label: string }> = [
  { base: "USD", quote: "NGN", label: "USD → NGN" },
  { base: "EUR", quote: "NGN", label: "EUR → NGN" },
  { base: "GBP", quote: "NGN", label: "GBP → NGN" },
  { base: "USD", quote: "KES", label: "USD → KES" },
  { base: "USD", quote: "GHS", label: "USD → GHS" },
  { base: "USD", quote: "INR", label: "USD → INR" },
  { base: "EUR", quote: "USD", label: "EUR → USD" },
];

export function getCurrencyName(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.name ?? code;
}
