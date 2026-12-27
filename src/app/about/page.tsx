import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TruthBoundaryNotice } from "@/components/TruthBoundaryNotice";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to RateStamp
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Methodology &amp; Truth Boundary
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-400">
          How RateStamp uses Primus zkTLS to create verifiable exchange rate proofs for invoices,
          and what those proofs do and do not guarantee.
        </p>
      </div>

      <TruthBoundaryNotice />

      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a] p-6 text-sm leading-relaxed text-slate-200">
        <h2 className="font-display text-xl font-bold text-white">How a RateStamp is generated</h2>
        <ol className="list-decimal pl-5 space-y-2 text-slate-400">
          <li>
            You select a base currency and quote currency (for example,{" "}
            <code className="font-mono text-slate-200">USD</code> to{" "}
            <code className="font-mono text-slate-200">NGN</code>) and optionally attach an invoice
            reference or amount.
          </li>
          <li>
            The server constructs the canonical endpoint{" "}
            <code className="font-mono text-slate-200">
              https://api.fxratesapi.com/latest?base=USD&amp;currencies=NGN
            </code>{" "}
            and runs a pre-flight check to confirm the pair is supported.
          </li>
          <li>
            The server executes{" "}
            <code className="font-mono text-slate-200">@primuslabs/zktls-core-sdk</code> in{" "}
            <code className="font-mono text-slate-200">proxytls</code> mode, extracting{" "}
            <code className="font-mono text-slate-200">$.base</code>,{" "}
            <code className="font-mono text-slate-200">$.rates.&#123;QUOTE&#125;</code>, and{" "}
            <code className="font-mono text-slate-200">$.date</code>.
          </li>
          <li>
            Before issuing a link, RateStamp verifies the Primus ECDSA signature and binds the
            attested URL, HTTP method, base currency, positive numeric rate, and provider date.
          </li>
        </ol>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-[#0f172a] p-6 text-sm leading-relaxed text-slate-400">
        <h2 className="font-display text-xl font-bold text-white">
          Public API rate vs. bank or parallel-market rate
        </h2>
        <p>
          RateStamp attests what a public mid-market rate API returned at the moment of the check.
          Banks, card networks, payout providers, and parallel markets apply their own spreads,
          fees, and liquidity pricing. Both parties should agree in advance on which reference
          rate governs the invoice.
        </p>
      </section>
    </div>
  );
}
