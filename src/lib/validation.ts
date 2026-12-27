import type { InvoiceContext } from "./types";

export interface ParsedRateStampInput {
  baseCurrency: string;
  quoteCurrency: string;
  canonicalApiUrl: string;
  invoiceContext?: InvoiceContext;
}

export type ValidationResult =
  | { ok: true; data: ParsedRateStampInput }
  | {
      ok: false;
      error: string;
      field?: "baseCurrency" | "quoteCurrency" | "invoiceRef" | "invoiceAmount";
    };

const RATE_API_ORIGIN = "https://api.fxratesapi.com";
const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/;
const CONTROL_CHAR_REGEX = /[\x00-\x1f\x7f]/;

export function validateCurrencyCode(
  raw: unknown,
  label: string
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== "string") {
    return { ok: false, error: `${label} must be a 3-letter currency code.` };
  }

  if (CONTROL_CHAR_REGEX.test(raw)) {
    return { ok: false, error: `${label} contains invalid characters.` };
  }

  const normalized = raw.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: `Select a ${label.toLowerCase()}.` };
  }

  if (!CURRENCY_CODE_REGEX.test(normalized)) {
    return {
      ok: false,
      error: `${label} must be a 3-letter ISO currency code (e.g. USD, NGN, EUR).`,
    };
  }

  return { ok: true, value: normalized };
}

export function validateInvoiceRef(
  raw: unknown
): { ok: true; value: string | undefined } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === "") {
    return { ok: true, value: undefined };
  }

  if (typeof raw !== "string") {
    return { ok: false, error: "Invoice reference must be text." };
  }

  if (CONTROL_CHAR_REGEX.test(raw)) {
    return { ok: false, error: "Invoice reference contains invalid characters." };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: undefined };
  }

  if (trimmed.length > 64) {
    return { ok: false, error: "Invoice reference cannot exceed 64 characters." };
  }

  return { ok: true, value: trimmed };
}

export function validateInvoiceAmount(
  raw: unknown
): { ok: true; value: number | undefined } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === "") {
    return { ok: true, value: undefined };
  }

  const num = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.trim()) : NaN;

  if (!Number.isFinite(num) || num <= 0) {
    return { ok: false, error: "Invoice amount must be a positive number." };
  }

  if (num > 1_000_000_000) {
    return { ok: false, error: "Invoice amount is too large." };
  }

  return { ok: true, value: num };
}

export function buildCanonicalRateApiUrl(baseCurrency: string, quoteCurrency: string): string {
  const candidate = `${RATE_API_ORIGIN}/latest?base=${encodeURIComponent(baseCurrency)}&currencies=${encodeURIComponent(quoteCurrency)}`;
  const parsed = new URL(candidate);

  if (parsed.origin !== RATE_API_ORIGIN || parsed.protocol !== "https:") {
    throw new Error("Constructed URL violated fixed rate API origin policy.");
  }

  return parsed.toString();
}

export function validateAndCanonicalizeStampInput(
  rawBase: unknown,
  rawQuote: unknown,
  rawInvoiceRef?: unknown,
  rawInvoiceAmount?: unknown
): ValidationResult {
  const baseResult = validateCurrencyCode(rawBase, "Base currency");
  if (!baseResult.ok) {
    return { ok: false, error: baseResult.error, field: "baseCurrency" };
  }

  const quoteResult = validateCurrencyCode(rawQuote, "Quote currency");
  if (!quoteResult.ok) {
    return { ok: false, error: quoteResult.error, field: "quoteCurrency" };
  }

  if (baseResult.value === quoteResult.value) {
    return {
      ok: false,
      error: "Base and quote currencies must be different.",
      field: "quoteCurrency",
    };
  }

  const refResult = validateInvoiceRef(rawInvoiceRef);
  if (!refResult.ok) {
    return { ok: false, error: refResult.error, field: "invoiceRef" };
  }

  const amountResult = validateInvoiceAmount(rawInvoiceAmount);
  if (!amountResult.ok) {
    return { ok: false, error: amountResult.error, field: "invoiceAmount" };
  }

  const canonicalApiUrl = buildCanonicalRateApiUrl(baseResult.value, quoteResult.value);

  const invoiceContext: InvoiceContext | undefined =
    refResult.value !== undefined || amountResult.value !== undefined
      ? {
          ...(refResult.value !== undefined ? { invoiceRef: refResult.value } : {}),
          ...(amountResult.value !== undefined ? { invoiceAmount: amountResult.value } : {}),
        }
      : undefined;

  return {
    ok: true,
    data: {
      baseCurrency: baseResult.value,
      quoteCurrency: quoteResult.value,
      canonicalApiUrl,
      ...(invoiceContext ? { invoiceContext } : {}),
    },
  };
}
