"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { CURRENCIES, POPULAR_PAIRS } from "@/lib/currencies";

type GenerationStep = 0 | 1 | 2 | 3;

const STEPS = [
  "1. Check API",
  "2. Primus zkTLS",
  "3. Verify claim",
  "4. Issue stamp",
];

interface CreatedStamp {
  stampId: string;
  stampPath: string;
  stampUrl: string;
  baseCurrency: string;
  quoteCurrency: string;
  canonicalApiUrl: string;
  primusVerified: boolean;
  verifiedAt: string;
  extractedClaim: {
    base: string;
    quote: string;
    rate: string;
    numericRate: number;
    apiDate: string;
  };
}

export function CreateStampForm() {
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [quoteCurrency, setQuoteCurrency] = useState("NGN");
  const [invoiceRef, setInvoiceRef] = useState("");
  const [invoiceAmount, setInvoiceAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState<GenerationStep>(0);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [created, setCreated] = useState<CreatedStamp | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isSubmitting) return;
    const t1 = setTimeout(() => setActiveStep(1), 800);
    const t2 = setTimeout(() => setActiveStep(2), 4000);
    const t3 = setTimeout(() => setActiveStep(3), 8000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isSubmitting]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreated(null);
    setCopied(false);
    setActiveStep(0);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/stamps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseCurrency,
          quoteCurrency,
          invoiceRef: invoiceRef.trim() || undefined,
          invoiceAmount: invoiceAmount.trim() || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError({
          message: data.error || "Unable to generate RateStamp.",
          code: data.code,
        });
        return;
      }

      setCreated(data as CreatedStamp);
    } catch {
      setError({
        message: "Network error while contacting RateStamp. Please try again.",
        code: "NETWORK_ERROR",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyLink() {
    if (!created) return;
    const shareUrl = created.stampUrl.startsWith("http")
      ? created.stampUrl
      : `${window.location.origin}${created.stampPath}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  }

  function handleSwap() {
    setBaseCurrency(quoteCurrency);
    setQuoteCurrency(baseCurrency);
    setError(null);
  }

  function fillPair(base: string, quote: string) {
    setBaseCurrency(base);
    setQuoteCurrency(quote);
    setError(null);
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0f172a]/95 p-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-50">
            Create a verifiable FX stamp
          </h2>
          <p className="text-xs text-slate-400">
            Attests live mid-market rate from <span className="font-mono text-slate-300">fxratesapi.com</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-1 text-[11px] font-semibold text-blue-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Instant Proof Link
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label
              htmlFor="baseCurrency"
              className="block text-xs font-semibold text-slate-300"
            >
              Invoice currency (From)
            </label>
            <select
              id="baseCurrency"
              name="baseCurrency"
              value={baseCurrency}
              onChange={(e) => setBaseCurrency(e.target.value)}
              disabled={isSubmitting}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070b14] px-3.5 py-2.5 font-mono text-sm font-medium text-slate-100 focus:border-blue-500 focus:outline-none disabled:opacity-60"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center sm:col-span-2">
            <button
              type="button"
              onClick={handleSwap}
              disabled={isSubmitting}
              aria-label="Swap currencies"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-700 bg-[#070b14] text-slate-300 hover:border-blue-500 hover:bg-blue-500/15 hover:text-blue-300 transition-colors disabled:opacity-50 sm:w-10"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="quoteCurrency"
              className="block text-xs font-semibold text-slate-300"
            >
              Settlement currency (To)
            </label>
            <select
              id="quoteCurrency"
              name="quoteCurrency"
              value={quoteCurrency}
              onChange={(e) => setQuoteCurrency(e.target.value)}
              disabled={isSubmitting}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070b14] px-3.5 py-2.5 font-mono text-sm font-medium text-slate-100 focus:border-blue-500 focus:outline-none disabled:opacity-60"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#070b14]/70 p-3.5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label
              htmlFor="invoiceRef"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300"
            >
              <FileText className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              Invoice reference
              <span className="font-normal text-slate-500">(optional, not attested)</span>
            </label>
            <input
              id="invoiceRef"
              name="invoiceRef"
              type="text"
              autoComplete="off"
              maxLength={64}
              placeholder="e.g. INV-2026-042"
              value={invoiceRef}
              onChange={(e) => setInvoiceRef(e.target.value)}
              disabled={isSubmitting}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-2 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="invoiceAmount"
              className="block text-xs font-semibold text-slate-300"
            >
              Amount in {baseCurrency}{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="invoiceAmount"
              name="invoiceAmount"
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 1500"
              value={invoiceAmount}
              onChange={(e) => setInvoiceAmount(e.target.value)}
              disabled={isSubmitting}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-2 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span className="font-medium">Quick pairs:</span>
            {POPULAR_PAIRS.map((p) => {
              const active = p.base === baseCurrency && p.quote === quoteCurrency;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => fillPair(p.base, p.quote)}
                  disabled={isSubmitting}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors disabled:opacity-50 ${
                    active
                      ? "border-blue-500 bg-blue-500/20 font-semibold text-blue-300"
                      : "border-slate-700 bg-[#070b14] text-slate-300 hover:border-blue-500/60"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Stamping rate...
              </>
            ) : (
              <>
                Stamp exchange rate
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      {isSubmitting && (
        <div
          aria-live="polite"
          className="mt-6 rounded-xl border border-slate-800 bg-[#070b14] p-3.5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            zkTLS Attestation Progress
          </p>
          <ol className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STEPS.map((label, idx) => {
              const done = idx < activeStep;
              const current = idx === activeStep;
              return (
                <li
                  key={label}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                    done
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-semibold"
                      : current
                        ? "border-blue-500/50 bg-blue-500/15 text-blue-300 font-semibold"
                        : "border-slate-800 bg-[#0f172a] text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : current ? (
                    <Loader2
                      className="h-3.5 w-3.5 shrink-0 animate-spin text-blue-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-700 bg-slate-900"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <div>
              <p className="font-semibold text-red-100">Unable to generate RateStamp</p>
              <p className="mt-1 text-red-200/90">{error.message}</p>
            </div>
          </div>
        </div>
      )}

      {created && (
        <div
          aria-live="polite"
          className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Primus Verified
              </span>
              <span className="font-mono text-sm font-semibold text-slate-100">
                1 {created.baseCurrency} ={" "}
                {created.extractedClaim.numericRate.toLocaleString("en-US", {
                  maximumFractionDigits: 4,
                })}{" "}
                {created.quoteCurrency}
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {new Date(created.verifiedAt).toLocaleString()}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="truncate rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 font-mono text-xs text-slate-200">
              {created.stampUrl}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0f172a] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy link
                  </>
                )}
              </button>
              <Link
                href={created.stampPath}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                Open proof
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
