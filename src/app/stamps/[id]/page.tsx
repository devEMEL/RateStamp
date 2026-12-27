import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { StampInspector } from "@/components/StampInspector";
import { TruthBoundaryNotice } from "@/components/TruthBoundaryNotice";
import { getCurrencyName } from "@/lib/currencies";
import { getStampById, isValidStampIdFormat, toPublicStampView } from "@/lib/store";
import { decodeAndVerifyStampToken } from "@/lib/token";

export const dynamic = "force-dynamic";

export default async function PublicStampPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string }>;
}) {
  const { id } = await params;
  const { d } = await searchParams;

  if (!isValidStampIdFormat(id)) {
    notFound();
  }

  let record = await getStampById(id);
  if (!record && typeof d === "string" && d.length > 0) {
    record = await decodeAndVerifyStampToken(d, id);
  }
  if (!record) {
    notFound();
  }

  const stamp = toPublicStampView(record);
  const inverseRate =
    stamp.extractedClaim.numericRate > 0 ? 1 / stamp.extractedClaim.numericRate : 0;
  const convertedAmount =
    stamp.invoiceContext?.invoiceAmount !== undefined
      ? stamp.invoiceContext.invoiceAmount * stamp.extractedClaim.numericRate
      : undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Stamp another rate
        </Link>
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0f172a] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]">
        <header className="bg-gradient-to-br from-[#0b132b] via-[#172554] to-[#1d4ed8] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-200">
              RateStamp · FX Settlement Certificate
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {stamp.primusVerified ? "Primus zkTLS Verified" : "Unverified"}
            </span>
          </div>

          <h1 className="mt-4 font-mono text-3xl font-bold tracking-tight sm:text-4xl">
            1 {stamp.baseCurrency} ={" "}
            {stamp.extractedClaim.numericRate.toLocaleString("en-US", {
              maximumFractionDigits: 6,
            })}{" "}
            {stamp.quoteCurrency}
          </h1>

          <p className="mt-2 text-xs text-blue-100/85">
            {getCurrencyName(stamp.baseCurrency)} to {getCurrencyName(stamp.quoteCurrency)}
            {inverseRate > 0 && (
              <>
                {" "}
                · Inverse: 1 {stamp.quoteCurrency} ={" "}
                {inverseRate.toLocaleString("en-US", { maximumFractionDigits: 6 })}{" "}
                {stamp.baseCurrency}
              </>
            )}
          </p>
        </header>

        <div className="p-5 sm:p-7 space-y-6">
          <section className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              Verified Claim
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
              The public rate API (<span className="font-mono text-blue-200">api.fxratesapi.com</span>) returned{" "}
              <span className="font-mono font-semibold text-white">
                1 {stamp.baseCurrency} = {stamp.extractedClaim.rate} {stamp.quoteCurrency}
              </span>{" "}
              (provider timestamp <span className="font-mono text-blue-200">{stamp.extractedClaim.apiDate}</span>)
              when this Primus zkTLS attestation was checked at{" "}
              <span className="font-mono text-blue-200">{new Date(stamp.verifiedAt).toUTCString()}</span>.
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Note: &ldquo;Proof verified at {new Date(stamp.verifiedAt).toISOString()}&rdquo; is a
              time-bound record of what that public API returned — not a guarantee of bank, card, or
              parallel-market rates.
            </p>
          </section>

          {stamp.invoiceContext && (
            <section className="rounded-xl border border-slate-800 bg-[#070b14] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Optional Invoice Context
                </p>
                <span className="text-[11px] text-slate-500">
                  User-supplied · Not attested by rate API
                </span>
              </div>
              <dl className="mt-2.5 grid gap-3 text-sm sm:grid-cols-2">
                {stamp.invoiceContext.invoiceRef && (
                  <div>
                    <dt className="text-xs text-slate-400">Invoice reference</dt>
                    <dd className="font-mono font-semibold text-slate-100">
                      {stamp.invoiceContext.invoiceRef}
                    </dd>
                  </div>
                )}
                {stamp.invoiceContext.invoiceAmount !== undefined && convertedAmount !== undefined && (
                  <div>
                    <dt className="text-xs text-slate-400">Calculated conversion</dt>
                    <dd className="font-mono font-semibold text-slate-100">
                      {stamp.invoiceContext.invoiceAmount.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      {stamp.baseCurrency} ={" "}
                      {convertedAmount.toLocaleString("en-US", { maximumFractionDigits: 2 })}{" "}
                      {stamp.quoteCurrency}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          <section>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Stamp Details
            </h2>
            <dl className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#070b14] text-sm">
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Stamp ID</dt>
                <dd className="sm:col-span-2 font-mono text-xs text-slate-200 break-all">
                  {stamp.stampId}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Currency pair</dt>
                <dd className="sm:col-span-2 font-mono text-slate-100">
                  {stamp.baseCurrency} / {stamp.quoteCurrency}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Exact API rate</dt>
                <dd className="sm:col-span-2 font-mono text-slate-100">
                  {stamp.extractedClaim.rate}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Provider timestamp</dt>
                <dd className="sm:col-span-2 font-mono text-xs text-slate-200">
                  {stamp.extractedClaim.apiDate}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Rate API source URL</dt>
                <dd className="sm:col-span-2 font-mono text-xs text-blue-400 break-all">
                  <a
                    href={stamp.canonicalApiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-blue-300"
                  >
                    {stamp.canonicalApiUrl}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Proof verified at</dt>
                <dd className="sm:col-span-2 font-mono text-xs text-slate-200">
                  {new Date(stamp.verifiedAt).toUTCString()}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">ECDSA signature</dt>
                <dd className="sm:col-span-2 text-xs text-slate-200">
                  {stamp.ecdsaVerified ? (
                    <span className="font-semibold text-emerald-400">
                      Verified (secp256k1 · Primus attestor key)
                    </span>
                  ) : (
                    <span className="font-semibold text-red-400">Unverified</span>
                  )}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                <dt className="font-medium text-slate-400">Stored evidence</dt>
                <dd className="sm:col-span-2 text-xs text-slate-200">
                  {stamp.evidenceIntegrityMatch ? (
                    <span className="font-semibold text-emerald-400">SHA-256 integrity intact</span>
                  ) : (
                    <span className="font-semibold text-red-400">Integrity mismatch detected</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <StampInspector stamp={stamp} />

          <TruthBoundaryNotice compact />
        </div>
      </article>
    </div>
  );
}
