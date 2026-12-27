import { CheckCircle2, Globe, Lock, ShieldCheck } from "lucide-react";
import { CreateStampForm } from "@/components/CreateStampForm";
import { TruthBoundaryNotice } from "@/components/TruthBoundaryNotice";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 space-y-5 pt-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            Primus zkTLS · Zero wallet or extension
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl leading-[1.08]">
            Lock in the invoice FX rate with cryptographic proof.
          </h1>

          <p className="text-base leading-relaxed text-slate-400">
            Pick a currency pair, stamp what a public rate API returned, and share one
            tamper-evident link with your client or freelancer. No more &ldquo;which rate did we
            use?&rdquo; disputes.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0f172a]/80 p-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-100">Signed by Primus Attestors</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  ECDSA-verified TLS session proof bound to the exact API URL and rate.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0f172a]/80 p-3.5">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-100">One Link for Both Sides</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Anyone with the URL can inspect the payload and re-verify the signature.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <CreateStampForm />
          <TruthBoundaryNotice compact />
        </div>
      </section>

      <section className="mt-14 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Example Settlement Certificate
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              What your client sees when they open a RateStamp link
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Illustrative preview
          </span>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6 rounded-xl border border-blue-500/30 bg-gradient-to-br from-[#0b132b] via-[#172554] to-[#1e40af] p-5 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-blue-200">
                USD / NGN
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Primus Verified
              </span>
            </div>
            <p className="mt-4 font-mono text-2xl font-bold sm:text-3xl">
              1 USD = 1,393.52 NGN
            </p>
            <p className="mt-2 text-xs text-blue-100/80">
              Source: api.fxratesapi.com/latest?base=USD&amp;currencies=NGN
            </p>
          </div>

          <div className="md:col-span-6 space-y-2.5 text-sm text-slate-400">
            <p className="font-semibold text-slate-100">Why this settles disputes fast:</p>
            <ul className="space-y-2 text-xs leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>Shows the exact rate, provider timestamp, and verification time.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>Separates attested API data from optional invoice reference &amp; amount.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>Includes a one-click &ldquo;Re-verify stored proof&rdquo; button for the recipient.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
